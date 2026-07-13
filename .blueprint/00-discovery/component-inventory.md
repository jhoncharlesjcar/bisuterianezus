# 🗃️ Component Inventory — Nezus Component Register

This document catalogs and describes the primary storefront and back-office components implemented in the Nezus platform.

---

## 1. Storefront Structural Components

### 1.1 Header
* **Path**: [components/layout/header.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)
* **Responsibility**: Site-wide navigation bar. Features category lists, logo transition, cart sheet trigger, wishlist link, and customer menu.
* **Props**: `variant?: 'transparent' | 'solid'`
* **Dependencies**: `useCart`, `useAuth`, `useWishlist`, `useStudioConfig`, `framer-motion`, `lucide-react`, `mega-menu.tsx`, `top-ticker.tsx`.
* **Complexity**: High. Implements logo scroll transition, megamenu portal, and active user context mapping.
* **Refactoring Opportunities**: Extract logo transition logic into a reusable scroll-reactive hook to decouple layout from animation implementations.

### 1.2 Footer
* **Path**: [components/layout/footer.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/footer.tsx)
* **Responsibility**: Editorial footer rendering social media links, store locator details, privacy shortcuts, and email marketing input.
* **Props**: None
* **Dependencies**: `useStudioConfig` (to draw link lists dynamically).
* **Complexity**: Medium.
* **Refactoring Opportunities**: Make the copyright and social media accounts configurable through Nezus Experience Studio config state.

### 1.3 StorefrontLayoutWrapper
* **Path**: [components/layout/storefront-sections.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/storefront-sections.tsx)
* **Responsibility**: Dynamic slot grid mapping. Reorders homepage layout sections dynamically based on CMS config values.
* **Props**: `hero`, `collections`, `products`, `about`, `lookbook`, `promotions`, `testimonials`, `newsletter` (React Nodes).
* **Dependencies**: `useStudioConfig`.
* **Complexity**: Medium. Maps slots dynamically by ID.
* **Refactoring Opportunities**: Add support for custom metadata mapping to inject specific HTML IDs or background layers dynamically.

---

## 2. Product Feature Components

### 2.1 ProductCard
* **Path**: [features/products/product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx)
* **Responsibility**: Visual card displaying thumbnails, prices, stock flags, favorites handler, and quick-add actions.
* **Props**: `product: Product`, `index?: number`
* **Dependencies**: `useCart`, `useAuth`, `useWishlist`, `useToast`, `QuickViewModal`, `framer-motion`, `@gsap/react`.
* **Complexity**: High. Integrates custom gesture touch snap carousels for mobile and single image fade-in controls on desktop hover.
* **Refactoring Opportunities**: Decouple the mobile/desktop thumbnail carousel logic into a unified `<ProductImageCarousel>` sub-component.

### 2.2 ProductDetails
* **Path**: [features/products/product-details.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx)
* **Responsibility**: Full product description display, multi-image thumbnail slider, quantity controller, add-to-cart call, and sticky floating mobile purchase drawer.
* **Props**: `product: Product`, `relatedProducts?: Product[]`
* **Dependencies**: `useCart`, `useAuth`, `useWishlist`, `useToast`, `SiWhatsapp`, `framer-motion`.
* **Complexity**: High. Handles intersection observers for sticky buy buttons, quantity ranges, and related products cards.
* **Refactoring Opportunities**: Decouple the Product Image Zoom gallery. Moving image magnifier out will simplify layout files.

---

## 3. Experience Studio Interface Components

### 3.1 StudioCanvas
* **Path**: [features/studio/components/shell/studio-canvas.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-canvas.tsx)
* **Responsibility**: Embedded storefront iframe container, scale-zoom adjustments, loading states, and viewport orientation controllers.
* **Props**: None
* **Dependencies**: `useStudioStore` (Zustand), `lucide-react`.
* **Complexity**: High. Implements postMessage listeners, 32ms event throttling, and iframe reload bypasses.
* **Refactoring Opportunities**: Decouple toolbar controllers from canvas logic.

### 3.2 StudioSidebar
* **Path**: [features/studio/components/shell/studio-sidebar.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-sidebar.tsx)
* **Responsibility**: Navigation menus inside CMS editor. Toggles configuration models (theme tokens, hero slider details, section placements, SEO scores).
* **Props**: None
* **Dependencies**: `useStudioStore` (Zustand), `lucide-react`.
* **Complexity**: Medium.
* **Refactoring Opportunities**: None. Clean mapping of module tags.

---

## 4. Reusable Atomic UI Primitives

### 4.1 AnimatedTitle
* **Path**: [components/ui/animated-title.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/animated-title.tsx)
* **Responsibility**: Splitting and character-revealing scroll-triggered typography animations.
* **Props**: `text: string`, `className?: string`, `theme?: 'light'|'dark'`, `duration?: number`, `stagger?: number`, `ease?: string`, `enableScrollTrigger?: boolean`
* **Dependencies**: `gsap`, `ScrollTrigger`.
* **Complexity**: Medium. Handles DOM text splits and hardware acceleration properties on targets.
* **Refactoring Opportunities**: Standardize split-type utility triggers.
