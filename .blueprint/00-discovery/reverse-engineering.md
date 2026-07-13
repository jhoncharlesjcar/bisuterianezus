# 🕵️ Reverse Engineering — System Architecture & Internals

This document details the internal runtime flows, rendering structures, and database interactions of the Nezus e-commerce and CMS platform.

---

## 1. Storefront Lifecycle & Initialization

When a user visits a storefront page:
1. **Server-Side Initialization (App Router)**:
   * Next.js executes [app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx).
   * The server runs `checkAndRunScheduledPublishes()` to verify and deploy any pending configuration changes.
   * `getPublishedConfig()` queries the `studio_config` table in Supabase.
   * `generateCSSVariables(config)` builds theme variables and injects them as raw CSS into the document's `<head>`.
   * The page HTML is returned with pre-rendered server components.
2. **Client-Side Hydration**:
   * The browser processes the HTML and mounts the context providers (`AuthProvider`, `AdminProvider`, `CartProvider`, `WishlistProvider`, `SearchProvider`).
   * The browser parses the URL query parameters. If it detects `?studio_preview=true`, it initializes the real-time preview mode in `<StudioPreviewProvider>`.

---

## 2. Cross-Iframe Communication Flow

The real-time page builder in Nezus Experience Studio uses a parent-child iframe communication loop:

```mermaid
sequenceDiagram
    participant Studio as Experience Studio (/admin/studio)
    participant Storefront as Storefront Iframe (/?studio_preview=true)

    Storefront->>Studio: window.parent.postMessage({ type: 'NEZUS_PREVIEW_READY' })
    Note over Studio: Zustand state changes (e.g. padding adjustments)
    Studio->>Storefront: iframe.contentWindow.postMessage({ type: 'NEZUS_STUDIO_UPDATE', config }, '*')
    Note over Storefront: StudioPreviewProvider updates local config state
    Note over Storefront: CSS tokens re-injected dynamically
    Note over Storefront: React UI re-renders inside preview canvas
```

---

## 3. Database Event Triggers & Inventory Flows

Nezus implements triggers in PostgreSQL to handle data synchronization:

```mermaid
graph TD
    OrderAPI["Checkout API (/api/orders)"] -->|"Insert"| DB_Order["orders Table"]
    OrderAPI -->|"Insert"| DB_Item["order_items Table"]
    
    DB_Item -->|"Trigger: decrement_stock"| DB_Prod["Update products stock"]
    DB_Item -->|"Trigger: decrement_stock"| DB_Log["Insert inventory_logs"]
    
    DB_Order -->|"Trigger: order_status_tracking"| DB_Track["Insert order_tracking log"]
```

1. **Checkout Event**:
   * The browser sends a POST request to `/api/orders` containing the cart items and shipping details.
   * The route handler uses the Supabase Admin client to insert records into the `orders` and `order_items` tables, bypassing client RLS for guest checkouts.
2. **Stock Decrement Trigger**:
   * On inserts to `order_items`, the database runs `decrement_stock_on_order()`.
   * This updates the `stock_quantity` in `products` and appends a 'sale' record to `inventory_logs`.
3. **Status Tracking Trigger**:
   * When an administrator updates an order's status, the `order_status_tracking` trigger runs `create_order_tracking_on_status_change()`.
   * This appends a tracking status entry to `order_tracking`, which the customer can view on their order details page.
