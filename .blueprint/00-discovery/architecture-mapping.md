# 🏛️ Architecture Mapping — System Diagrams & Visual Models

This document presents structural, behavioral, and data models of the Nezus storefront and CMS, rendered using Markdown Mermaid diagrams.

---

## 1. Component Tree

The following diagram maps the component nesting hierarchy for both the public storefront and the editor canvas:

```mermaid
graph TD
    RootLayout["RootLayout (app/layout.tsx)"]
    
    %% Storefront Branch
    RootLayout --> Header["Header (components/layout/header.tsx)"]
    RootLayout --> StorefrontWrapper["StorefrontLayoutWrapper (storefront-sections.tsx)"]
    RootLayout --> Footer["Footer (components/layout/footer.tsx)"]
    
    Header --> Megamenu["MegaMenu (layout/mega-menu.tsx)"]
    Header --> Ticker["TopTicker (layout/top-ticker.tsx)"]
    
    StorefrontWrapper -->|"Slot: hero"| Hero["Hero (features/brand/hero.tsx)"]
    StorefrontWrapper -->|"Slot: collections"| CatGrid["CategoryGrid (features/products/category-grid.tsx)"]
    StorefrontWrapper -->|"Slot: products"| FeatProd["FeaturedProducts (features/products/featured-products.tsx)"]
    StorefrontWrapper -->|"Slot: about"| About["About (features/brand/about.tsx)"]
    StorefrontWrapper -->|"Slot: lookbook"| Lookbook["Lookbook (features/brand/lookbook.tsx)"]
    StorefrontWrapper -->|"Slot: promotions"| Octagon["OctagonCollection (brand/octagon-collection.tsx)"]
    StorefrontWrapper -->|"Slot: testimonials"| Testimonials["Testimonials (features/brand/testimonials.tsx)"]
    StorefrontWrapper -->|"Slot: newsletter"| Contact["Contact (features/brand/contact.tsx)"]
    
    FeatProd --> ProdCard["ProductCard (features/products/product-card.tsx)"]
    ProdCard --> QuickView["QuickViewModal (products/quick-view-modal.tsx)"]
    
    %% Admin Studio Canvas Branch
    RootLayout -->|"Route: /admin/studio"| StudioCanvas["StudioCanvas (shell/studio-canvas.tsx)"]
    StudioCanvas -->|"Iframe Container"| StorefrontIframe["Storefront Iframe (/?studio_preview=true)"]
    StudioCanvas -->|"Sidebar Editor"| StudioSidebar["StudioSidebar (shell/studio-sidebar.tsx)"]
    StudioCanvas -->|"Topbar Controls"| StudioTopbar["StudioTopbar (shell/studio-topbar.tsx)"]
```

---

## 2. Dependency Graph

This graph maps import dependencies and boundaries between high-level project directories:

```mermaid
graph RL
    App["/app (Pages & APIs)"] --> Components["/components (Layout & UI)"]
    App --> Features["/features (Domain Logic)"]
    App --> Lib["/lib (Contexts & Helpers)"]
    
    Components --> Features
    Components --> Lib
    
    Features --> Lib
    
    Lib --> SupabaseSDK["@supabase/supabase-js"]
```

---

## 3. Module Graph

This diagram shows the encapsulation boundaries of the domain modules inside the `features` folder:

```mermaid
graph TD
    subgraph Features Module Boundary
        Studio["features/studio (CMS Engine)"]
        Products["features/products (Catalog / Reviews)"]
        Brand["features/brand (Editorial / Hero)"]
        Cart["features/cart (CartSheet UI)"]
    end
    
    subgraph Common Library Boundary
        LibContexts["lib/*-context.tsx (Global Contexts)"]
        LibTypes["lib/types.ts (Interfaces)"]
    end
    
    Studio --> LibContexts
    Products --> LibContexts
    Cart --> LibContexts
    Brand --> LibContexts
    
    LibContexts --> LibTypes
```

---

## 4. Data Flow Model

This diagram illustrates how user interactions trigger state mutations that are synced back to the database:

```mermaid
graph TD
    User["User Interaction"] -->|"Action: Add To Cart"| UI_Component["ProductCard / ProductDetails"]
    UI_Component -->|"Call State Modifier"| CartContext["CartContext (useCart)"]
    CartContext -->|"Update React State"| LocalState["items Array State"]
    LocalState -->|"Effect Hook"| LocalStorage["localStorage ('nezus-cart')"]
    
    User -->|"Action: Submit Order"| CheckoutPage["CheckoutPage (/checkout)"]
    CheckoutPage -->|"Fetch POST JSON"| OrderAPI["/api/orders Handler"]
    OrderAPI -->|"Admin Bypass Query"| SupabaseDB[("Supabase Database")]
    SupabaseDB -->|"SQL Trigger"| StockUpdate["Decrement product stock"]
    SupabaseDB -->|"SQL Trigger"| LogEntry["Insert inventory_logs"]
```

---

## 5. Rendering Flow

This model maps the hybrid Server-Side Rendering (SSR) and Client-Side Re-hydration pipeline:

```mermaid
sequenceDiagram
    participant Browser as Browser Client
    participant Server as Next.js Server Node
    participant DB as Supabase DB

    Browser->>Server: HTTP GET /
    Server->>DB: Query studio_config (SEO, theme, layout config)
    DB-->>Server: Return settings JSON
    Server->>Server: generateCSSVariables() injection
    Server->>Server: Compile page.tsx (slot mapping)
    Server-->>Browser: Return HTML doc + CSS styles
    Note over Browser: Browser renders HTML & loads JS bundles
    Browser->>Browser: Hydrate Context Providers (Auth, Cart, Wishlist)
    Note over Browser: Interactive Storefront Ready
```

---

## 6. Routing Map

The following map outlines the structure of storefront and API routes managed by the Next.js App Router:

```mermaid
graph TD
    RootRoute["Next.js Router"]
    
    %% Public Routes
    RootRoute --> Storefront["Public Pages"]
    Storefront --> Home["/ (Homepage)"]
    Storefront --> Tienda["/tienda (Catalog)"]
    Storefront --> Nosotros["/nosotros (About Us)"]
    Storefront --> Club["/club-nezus (Subscribers)"]
    Storefront --> Detail["/producto/[slug] (Product Detail)"]
    Storefront --> Checkout["/checkout (Order checkout)"]
    Storefront --> Confirmed["/pedido-confirmado (Confirmation)"]
    Storefront --> Dynamic["/[slug] (Dynamic Page Catch-All)"]
    
    %% Admin Routes
    RootRoute --> Admin["Admin Panel (Protected)"]
    Admin --> AdminHome["/admin (Dashboard)"]
    Admin --> AdminStudio["/admin/studio (Experience Studio)"]
    Admin --> AdminOrders["/admin/pedidos (Orders list)"]
    Admin --> AdminProducts["/admin/productos (Inventory list)"]
    
    %% API Routes
    RootRoute --> API["API Endpoints (/api/*)"]
    API --> APISearch["/api/search (Catalog Query)"]
    API --> APIOrders["/api/orders (Submit/Get Orders)"]
    API --> APILogout["/api/auth/logout (Session Clear)"]
```

---

## 7. Provider Hierarchy

The nesting sequence of Context Providers configured in [layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx):

```mermaid
graph TD
    StudioPreviewProvider --> ThemeProvider
    ThemeProvider --> AuthProvider
    AuthProvider --> AdminProvider
    AdminProvider --> CartProvider
    CartProvider --> WishlistProvider
    WishlistProvider --> SearchProvider
    SearchProvider --> PageContent["Page Content View"]
```

---

## 8. State Flow Model

This diagram traces state tracking in the visual layout editor (Zustand) and storefront variables:

```mermaid
graph TD
    subgraph Zustand Editor Store (features/studio/store/studio-store.ts)
        DraftConfig["config (Active Workspace Draft)"]
        PublishedConfig["publishedConfig (Live State)"]
        HistoryStack["history (Undo/Redo Stack, max 50)"]
    end
    
    subgraph Storefront Client State
        ClientConfig["Storefront config State"]
    end

    DraftConfig -->|"Action: updateConfig"| HistoryStack
    DraftConfig -->|"Publish Action"| PublishedConfig
    DraftConfig -->|"Throttled postMessage (32ms)"| ClientConfig
```

---

## 9. API Flow Model

This model traces order creation requests through the checkout API endpoint:

```mermaid
sequenceDiagram
    participant Client as Checkout Client Page
    participant Handler as /api/orders Route Handler
    participant AdminClient as Supabase Admin Client
    participant DB as Supabase PostgreSQL

    Client->>Handler: POST /api/orders (cart items, shipping address)
    Note over Handler: Validate fields & items
    Handler->>AdminClient: Initialize createAdminClient()
    Note over Handler: Bypasses client RLS policies
    Handler->>DB: INSERT INTO orders
    DB-->>Handler: Return order record (order_id)
    Handler->>DB: INSERT INTO order_items (linked to order_id)
    Handler->>DB: INSERT INTO coupon_usage (if coupon applied)
    Handler-->>Client: Return JSON { success: true, orderNumber }
```

---

## 10. Database Relations (ER Model)

The database schema, showing key relationships and tables:

```mermaid
erDiagram
    categories {
        uuid id PK
        varchar name
        varchar slug
        text description
        text image_url
    }
    
    products {
        uuid id PK
        varchar name
        varchar slug
        text description
        decimal price
        decimal compare_at_price
        uuid category_id FK
        uuid collection_id FK
        text image_url
        varchar image_position
        boolean in_stock
        integer stock_quantity
        integer low_stock_threshold
        varchar sku
        boolean featured
        text short_description
    }

    reviews {
        uuid id PK
        uuid product_id FK
        uuid user_id FK
        integer rating
        varchar title
        text comment
        text_array images
        boolean verified_purchase
        integer helpful_count
        varchar status
    }

    review_votes {
        uuid id PK
        uuid review_id FK
        uuid user_id FK
        boolean is_helpful
    }

    orders {
        uuid id PK
        uuid user_id FK
        varchar order_number
        varchar status
        decimal subtotal
        decimal discount_amount
        decimal shipping_cost
        decimal total
        varchar shipping_full_name
        varchar shipping_phone
        varchar shipping_address_line1
        varchar shipping_city
        varchar payment_method
        varchar payment_status
        varchar coupon_code
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        varchar product_name
        integer quantity
        decimal unit_price
        decimal total_price
    }

    order_tracking {
        uuid id PK
        uuid order_id FK
        varchar status
        varchar title
        text description
    }

    wishlists {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
    }

    profiles {
        uuid id PK
        varchar email
        varchar full_name
        varchar phone
        text avatar_url
    }

    admin_roles {
        uuid id PK
        uuid user_id FK
        varchar role
        text_array permissions
    }

    products ||--o| categories : "belongs to category"
    reviews ||--|| products : "belongs to product"
    review_votes ||--|| reviews : "votes review"
    order_items ||--|| orders : "belongs to order"
    order_items ||--o| products : "links product"
    order_tracking ||--|| orders : "tracks order"
    wishlists ||--|| products : "likes product"
    profiles ||--o| orders : "places order"
    admin_roles ||--|| profiles : "defines permissions"
```
