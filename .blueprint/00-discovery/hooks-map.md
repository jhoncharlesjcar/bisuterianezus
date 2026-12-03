# ⚓ Hooks Map — Custom React Hooks Directory

This document catalogs and describes the custom React hooks utilized in the Nezus platform, detailing their parameters, return values, and underlying state behaviors.

---

## 1. Application Context Hooks

### 1.1 `useCart`
* **Path**: [lib/cart-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/cart-context.tsx)
* **Responsibility**: Provides access to cart items and mutation functions.
* **Return Interface**:
  ```typescript
  interface CartContextType {
    items: CartItem[]
    addToCart: (product: Product) => void
    removeFromCart: (productId: string) => void
    updateQuantity: (productId: string, quantity: number) => void
    clearCart: () => void
    itemCount: number
    total: number
  }
  ```
* **Implementation Details**: Uses `localStorage` to persist cart items across browser sessions.

### 1.2 `useWishlist`
* **Path**: [lib/wishlist-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/wishlist-context.tsx)
* **Responsibility**: Manages client-side access to favorite products and syncs changes with Supabase.
* **Return Interface**:
  ```typescript
  interface WishlistContextType {
    items: WishlistItem[]
    loading: boolean
    addToWishlist: (product: Product) => Promise<void>
    removeFromWishlist: (productId: string) => Promise<void>
    isInWishlist: (productId: string) => boolean
    itemCount: number
  }
  ```
* **Implementation Details**: Sourced from the `wishlists` table in Supabase. Only executes database queries when a user session is active.

### 1.3 `useAuth`
* **Path**: [lib/auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx)
* **Responsibility**: Manages authentication sessions, profiles, and registration/login actions.
* **Return Interface**:
  ```typescript
  interface AuthContextType {
    user: User | null
    profile: Profile | null
    session: Session | null
    loading: boolean
    signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>
    signIn: (email: string, password: string) => Promise<{ error: Error | null }>
    signOut: () => Promise<void>
    updateProfile: (data: Partial<Profile>) => Promise<{ error: Error | null }>
  }
  ```
* **Implementation Details**: Uses Supabase auth session listeners to automatically fetch user profiles from the `profiles` table.

### 1.4 `useSearch`
* **Path**: [lib/search-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/search-context.tsx)
* **Responsibility**: Manages state for the storefront search bar and queries the `/api/search` route handler.
* **Return Interface**:
  ```typescript
  interface SearchContextType {
    query: string
    filters: SearchFilters
    results: Product[]
    isSearching: boolean
    setQuery: (query: string) => void
    setFilters: (filters: SearchFilters) => void
    search: () => Promise<void>
    clearSearch: () => void
  }
  ```

---

## 2. Experience Studio Hooks

### 2.1 `useStudioStore`
* **Path**: [features/studio/store/studio-store.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/store/studio-store.ts)
* **Responsibility**: Accesses the global Zustand store to manage draft configurations, viewport orientations, and editor options.
* **Return Interface**: Retrieves specific variables (e.g. `config`, `viewport`) and actions (e.g. `updateConfig`, `undo`, `redo`).

### 2.2 `useStudioConfig`
* **Path**: [features/studio/components/shell/studio-preview-provider.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-preview-provider.tsx)
* **Responsibility**: Fetches layout configurations for storefront pages and flags if the client is rendered inside the editor's preview iframe.
* **Return Interface**:
  ```typescript
  {
    config: StudioConfig
    isPreview: boolean
  }
  ```

---

## 3. Utility Hooks

### 3.1 `useToast`
* **Path**: [hooks/use-toast.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/hooks/use-toast.ts)
* **Responsibility**: Thin adapter that keeps the `toast({ title, description, variant })` call shape and delegates to **sonner** (`<Toaster />` mounted in `app/layout.tsx`). Single toast system since 2026-09-23.

### 3.2 `useMobile`
* **Path**: [hooks/use-mobile.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/hooks/use-mobile.ts)
* **Responsibility**: Uses window resize listeners to detect if the viewport width falls below the mobile breakpoint (768px).
