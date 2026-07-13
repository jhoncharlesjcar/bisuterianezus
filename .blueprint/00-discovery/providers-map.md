# 🌲 Providers Map — React Context Tree Hierarchy

This document registers and visualizes the provider component hierarchy loaded in the root layout of the Nezus storefront.

---

## 1. Provider Tree Hierarchy Layout

When the application compiles [layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx), React mounts the context providers in the following nested hierarchy:

```markdown
RootLayout (app/layout.tsx)
 └── StudioPreviewProvider (features/studio/components/shell/studio-preview-provider.tsx)
      └── ThemeProvider (components/theme-provider.tsx)
           └── Providers (components/layout/providers.tsx)
                ├── AuthProvider (lib/auth-context.tsx)
                │    └── AdminProvider (lib/admin-context.tsx)
                │         └── CartProvider (lib/cart-context.tsx)
                │              └── WishlistProvider (lib/wishlist-context.tsx)
                │                   └── SearchProvider (lib/search-context.tsx)
                │                        └── (Page Content / Storefront Views)
                └── Toaster / Sonner / Analytics
```

---

## 2. Providers Details & Responsibilities

### 2.1 `StudioPreviewProvider`
* **Path**: [features/studio/components/shell/studio-preview-provider.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-preview-provider.tsx)
* **Active Variables**:
  * `config: StudioConfig`
  * `isPreview: boolean`
* **Responsibility**: Checks for the `?studio_preview=true` query parameter. If active, it mounts postMessage listeners to receive real-time styling updates and apply them to the storefront page.

### 2.2 `ThemeProvider`
* **Path**: [components/theme-provider.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/theme-provider.tsx)
* **Responsibility**: Integrates `next-themes` to toggle dark mode classes on page nodes.

### 2.3 `AuthProvider`
* **Path**: [lib/auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx)
* **Responsibility**: Manages user sessions, profile queries, and registration/login actions.

### 2.4 `AdminProvider`
* **Path**: [lib/admin-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/admin-context.tsx)
* **Responsibility**: Restricts back-office route access to users with verified administrator permissions.

### 2.5 `CartProvider`
* **Path**: [lib/cart-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/cart-context.tsx)
* **Responsibility**: Provides global state for cart items and checkout totals, persisting changes to `localStorage`.

### 2.6 `WishlistProvider`
* **Path**: [lib/wishlist-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/wishlist-context.tsx)
* **Responsibility**: Manages client-side access to favorite products and syncs changes with Supabase.

### 2.7 `SearchProvider`
* **Path**: [lib/search-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/search-context.tsx)
* **Responsibility**: Manages search queries, active filters, and result lists, querying the `/api/search` endpoint.
