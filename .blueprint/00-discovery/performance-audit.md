# ⚡ Performance Audit — Web Vitals & Hydration Analysis

This document evaluates the page speed, bundle sizes, rendering cycles, and core Web Vitals for Nezus.

---

## 1. Core Web Vitals Status

* **TTFB (Time to First Byte)**:
  * **Risk**: High. The root layout ([layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)) executes blocking operations:
    * ~~`await checkAndRunScheduledPublishes()`~~ (resuelto: ahora lo ejecuta el cron `/api/cron/scheduled-publishes`)
    * `const config = await getPublishedConfig()`
  * **Impact**: These database queries block the response stream, increasing TTFB for first-time visitors.
* **CLS (Cumulative Layout Shift)**:
  * **Risk**: Medium. The catalog page (`/tienda`) fetches categories and products client-side via Supabase client queries. Until the data is loaded, a spinner is shown. When the data loads, the grid expands, causing layout shifts.
* **LCP (Largest Contentful Paint)**:
  * **Risk**: Low-Medium. Homepage slides in the Hero section support video files (`.mp4`) hosted on Cloudinary. If video loads are slow, the LCP score will drop.
* **INP (Interaction to Next Paint)**:
  * **Risk**: Low-Medium. The custom Experience Studio drag-and-drop actions use client-side Zustand store changes. Store operations are throttled to 32ms (~30 FPS) to maintain responsiveness.

---

## 2. Rendering & Hydration Audit

* **Hydration Warnings**:
  * Both `<html>` and `<body>` tags in [layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx) have `suppressHydrationWarning` active.
  * This is typically used to hide hydration mismatches between server-rendered layouts and client-side updates (such as CSS tokens generated dynamically from database configs).
* **Duplicate Render Loops**:
  * The custom Experience Studio has a historical snapshot buffer. This requires checking state differences across the full config object. Without careful memoization, editing a single spacing variable can cause the entire sidebar form panel to re-render.

---

## 3. Asset & Optimization Check

### A. Product Image Optimization
* The custom function `optimizeCloudinaryUrl` (defined in [lib/utils.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/utils.ts)) optimizes Cloudinary assets:
  ```typescript
  return url.replace("/image/upload/", `/image/upload/c_limit,w_1000,f_auto,q_auto/`)
  ```
  * **Positive**: It correctly configures auto-formats (`f_auto`) and quality limits (`q_auto`).
  * **Constraint**: Hardcoding `w_1000` (1000px wide) means mobile phones download larger images than necessary, while large desktop displays may receive slightly blurred resolutions.

### B. Font Loading
* Font definitions are loaded using `@font-face` blocks inside `app/globals.css`.
* Fonts are configured with `font-display: swap` to prevent render blocking, which is a good practice.
* However, font files are hosted locally under public paths. If they are not cached by a CDN, they can cause visual text flashes (FOUT) on slow connections.

---

## 4. Key Performance Recommendations

1. **Move Background Tasks to Cron Workflows**:
   * Resuelto (2026-09-23): las publicaciones programadas corren en el cron de Vercel vía `runDueScheduledPublishes`.
2. **Implement Skeleton Placeholders**:
   * Replace the loading spinner in `/tienda` with skeleton placeholders (`/components/ui/skeleton-gold.tsx`) to reserve space for product cards, reducing Cumulative Layout Shift (CLS).
3. **Decouple and Optimize Cloudinary Image Widths**:
   * Update the optimization utility to accept variable width parameters based on component sizes (e.g. `w_400` for grid cards and `w_1200` for detail galleries).
