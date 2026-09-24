# 🏛️ Architecture Overview — Nezus E-commerce Platform

This document describes the architectural style, design patterns, and engineering choices that define the Nezus storefront and CMS platform.

---

## 1. High-Level Architectural Style

Nezus is designed as a hybrid e-commerce platform combining:
1. **Next.js App Router Storefront**: Optimized for static loading, performance, and SEO.
2. **Headless CMS & EMS (Experience Management System)**: Managed via the custom **Nezus Experience Studio** inside the admin portal.
3. **Serverless Database & API Integration**: Powered by Supabase (Auth, RLS, DB functions, and Realtime).

```mermaid
graph TD
    Storefront["Next.js Storefront (Client/SSR)"]
    Admin["Nezus Admin Panel (/admin)"]
    StudioCanvas["Experience Studio (Zustand & Iframe)"]
    API["Next.js Route Handlers (/api)"]
    DB[("Supabase PostgreSQL")]
    Auth["Supabase Authentication"]

    Admin --> StudioCanvas
    StudioCanvas -- postMessage / iframe --> Storefront
    Storefront --> DB
    Storefront --> Auth
    API --> DB
    Admin --> DB
```

---

## 2. Rendering Patterns: Hybrid SSR & CSR

Nezus leverages React 19's Server Components and Client Components to balance SEO requirements and real-time CMS customizability:

* **Static Storefront (SSR with ISR)**:
  * The homepage (`app/page.tsx`) is statically compiled and revalidated every hour (`revalidate = 3600`).
  * The store catalog (`app/tienda/page.tsx`) uses a dynamic client-side filtering system on top of a static page skeleton.
* **Slot Pattern for Dynamic Layouts**:
  * Instead of rendering the homepage as a single monolith, the storefront uses a **Slot Pattern** implemented in [storefront-sections.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/storefront-sections.tsx).
  * The parent page (`app/page.tsx`) passes server-rendered, SEO-friendly components (e.g. `<FeaturedProducts />`, `<Hero />`, `<Lookbook />`) as props (slots) to `<StorefrontLayoutWrapper>`.
  * The wrapper is a client component that reads the active layout sequence from the database (via Zustand/Context) and reorders the slots dynamically on the client, maintaining fast SSR loads and indexable HTML while allowing zero-code structure changes.
* **Studio Preview Bypass**:
  * Storefront pages check for the `?studio_preview=true` URL query parameter.
  * When active, the storefront mounts `<StudioPreviewProvider>` to establish a parent-child communication channel via `window.postMessage`, allowing real-time CSS token injection and section shuffling inside the editor canvas.

---

## 3. Data Fetching & State Management

Nezus operates on a split state management model:

### A. Storefront State
* **Cart Context**: React Context in [cart-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/cart-context.tsx) storing items, totals, and counts. It syncs cart state with `localStorage` for session persistence.
* **Wishlist Context**: React Context in [wishlist-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/wishlist-context.tsx) fetching and modifying favorite products in Supabase.
* **Auth Context**: React Context in [auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx) listening to Supabase auth state changes and updating the logged-in user profile.
* **Memoization Optimization**: Both `auth-context.tsx` and `wishlist-context.tsx` memoize the Supabase browser client (`useMemo(() => createClient(), [])`) to prevent duplicate client initialization on re-renders, reducing memory leaks and socket overhead.

### B. Experience Studio State (Zustand)
* The Experience Studio editor uses **Zustand** in [studio-store.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/store/studio-store.ts) to manage:
  * Draft vs. Published configs.
  * UI state (viewport sizes, open panels, selected sections).
  * A 50-step transaction history (`undo`/`redo` stack).
  * Changes are automatically throttled to ~30 FPS (32ms delay) before being dispatched via `postMessage` to the preview frame, safeguarding performance and avoiding visual stutters.

---

## 4. API & Route Handler Architecture

Custom business processes are decoupled from client components and run on Next.js Route Handlers:
* **Checkout Order Placement (`POST /api/orders`)**: Creates orders for registered users and guests. It leverages `SUPABASE_SERVICE_ROLE_KEY` to bypass Row Level Security (RLS) for guest orders, ensuring secure database records without exposing system-wide privileges to the browser.
* **Order Retrieval (`GET /api/orders/[id]`)**: Fetches order items and tracking information. It enforces strict ownership validation: if the order belongs to a registered user, it verifies their JWT session. If the order is a guest purchase, it validates using a token/UUID bypass.

---

## 5. Security & Middleware Configuration

* **Next.js Proxy** (antes middleware, renombrado en Next.js 16): Handles route protection in [proxy.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/proxy.ts). It enforces that requests to `/admin` and `/perfil` have valid user sessions and queries `admin_roles` for administrator routes.
* **Next Config Security Headers**: Configured in [next.config.mjs](file:///c:/Users/Usuario/Desktop/nezus-website-main/next.config.mjs), Nezus applies strict HTTP headers, including:
  * **Content Security Policy (CSP)**: Restrictions on script sources, image hostnames (Cloudinary, Unsplash, Supabase), and iframe ancestry.
  * **HSTS (Strict-Transport-Security)**: Enforced for 2 years (`max-age=63072000`) including subdomains.
  * **Other standards**: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, and same-origin-only API CORS rules.
