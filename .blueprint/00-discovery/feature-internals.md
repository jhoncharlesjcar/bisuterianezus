# ⚙️ Feature Internals — Functional Architecture

This document breaks down the internal components, data flows, hooks, contexts, and database integrations of the core features in Nezus.

---

## 1. CMS Experience Studio (Visual Layout Editor)

* **Directory**: [features/studio](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/)
* **Components Involved**:
  * `StudioCanvas`: Renders the preview iframe and orientation toolbar.
  * `StudioSidebar`: Displays modules (Theme, Sections, Hero, Footer, SEO).
  * `StudioPreviewProvider`: Real-time postMessage state updates.
* **Hooks Used**:
  * `useStudioStore` (Zustand): Manages draft state and transaction history.
  * `useStudioConfig` (React Context): Fetches layout settings on the storefront.
* **Providers**: `StudioPreviewProvider` (storefront client).
* **Zustand Store**: [studio-store.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/store/studio-store.ts)
* **Data Flow**:
  1. Editor UI alters layout parameters ➔ updates Zustand state.
  2. The Zustand store saves changes in the draft state.
  3. `useStudioStore` triggers a `postMessage` layout update (throttled at 32ms) to the iframe.
  4. The storefront iframe processes the layout state and updates local variables dynamically.
* **Supabase Integration**:
  * Runs upsert calls to `studio_config` using server actions in [config.actions.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/actions/config.actions.ts).
  * Creates history logs in `studio_versions` on every publish action.

---

## 2. Product Catalog & Search

* **Directory**: [features/products](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/)
* **Components Involved**:
  * `TiendaPage`, `TiendaContent`: Handles page rendering.
  * `ProductCard`: Visual card for inventory listings.
  * `FiltersContent`: Sidebar for categories and price ranges.
  * `ProductDetails`: Single product detail layout.
* **Hooks Used**:
  * `useSearch`: Context hook for global search overlay.
  * `useSearchParams`: Extracts URL query variables.
  * `useGSAP`: Controls entrance animations on the grid.
* **Contexts**: `SearchContext` (defined in [search-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/search-context.tsx)).
* **Data Flow**:
  1. User edits category selections, searches terms, or adjusts price boundaries.
  2. Component state updates triggers `loadProducts()`.
  3. `loadProducts` calls the client-side Supabase client to fetch filtered products.
  4. React updates the DOM to display the matching products.
* **Supabase Integration**:
  * Calls `supabase.from("products").select(...)` with active filters.
  * Performs searches on `products` using SQL `ilike` operations:
    ```sql
    OR(name.ilike.%query%, description.ilike.%query%, sku.ilike.%query%)
    ```

---

## 3. Cart, Checkout & Order Processing

* **Directories**: [features/cart](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/cart/), [app/checkout](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/checkout/), [app/pedido-confirmado](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/pedido-confirmado/)
* **Components Involved**:
  * `CartSheet`: Shopping bag drawer.
  * `CheckoutPage`: Purchase checkout form.
  * `ConfirmacionContent`: Displays purchase receipts and WhatsApp redirection triggers.
* **Hooks Used**:
  * `useCart`: Context wrapper for cart actions.
  * `useAuth`: Retrieves profile information to auto-fill form details.
* **Contexts**: `CartContext` (defined in [cart-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/cart-context.tsx)).
* **Data Flow**:
  1. User clicks "Añadir a la bolsa" ➔ triggers `addToCart()` to append the item.
  2. The cart state updates and is written to `localStorage`.
  3. User fills the checkout form and clicks "Realizar Pedido" ➔ POST request is sent to `/api/orders`.
  4. The checkout API validates items and creates database entries in `orders` and `order_items`.
  5. The client redirects to `/pedido-confirmado?order=NZ-YYYYMMDD-XXXX`.
  6. The confirmation page reads order data, clears the cart, and builds the WhatsApp message template.
* **Supabase Integration**:
  * `/api/orders` uses `createAdminClient` with service role keys to insert rows into `orders`, `order_items`, and `coupon_usage` tables, bypassing standard client RLS.

---

## 4. User Auth & Profiles

* **Directory**: [lib/auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx)
* **Components Involved**: `LoginPage`, `RegistroPage`, `Header`, `perfil/page.tsx`
* **Hooks Used**: `useAuth`, `useState`, `useEffect`, `useMemo`
* **Contexts**: `AuthContext`
* **Data Flow**:
  1. User enters their credentials ➔ calls `signIn` or `signUp` from `useAuth`.
  2. Supabase logs in the user and triggers the `onAuthStateChange` listener.
  3. The listener fetches the matching profile from the `profiles` table.
  4. React updates states across the header and checkout forms.
* **Supabase Integration**:
  * Listens to session updates via `supabase.auth.onAuthStateChange`.
  * Selects and updates profile information from the `profiles` table.
