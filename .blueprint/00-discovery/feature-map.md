# 🗺️ Feature Map — Functional Scope & Capabilities

This document catalogs and outlines the business logic features implemented in the Nezus platform.

---

## 1. Product Catalog & Taxonomies

Nezus implements a dual taxonomy system to separate physical characteristics from marketing strategies:

* **Strict Physical Categories**: Products are cataloged under physical parent categories: `Aretes`, `Collares`, `Pulseras`, and `Carteras`.
* **Marketing Collections**: Parallel promotion categories for campaigns: `Geometría del Lujo`, `Edición Limitada`, `Resplandor Estival`, and `Elegancia Nocturna`.
* **Store Filtering System**: Implemented in [tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx). It lets customers search, filter by category/collection, dynamically slide price boundaries, and sort by price, name, date, or relevancy.
* **Product Detail & Reviews**:
  * Persistent gallery view with stock threshold alarms.
  * Verified purchase review system with star ratings and helpfulness votes on comments.

---

## 2. Cart & Conversion Flow

* **Shopping Cart Sheet**: A side sheet containing chosen products, quantities, and pricing calculations. Syncs automatically to client `localStorage`.
* **Checkout Processor**: Consolidated form in [checkout/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/checkout/page.tsx) that:
  * Collects shipping parameters (Full Name, Phone, City, Address).
  * Enforces minimum free shipping rules (Free above S/ 150, otherwise S/ 10).
  * Captures chosen payment methods: Yape/Plin, Bank Transfer, or Cash on Delivery.
  * Processes database records inside `/api/orders` to generate unique order tickets matching the `NZ-YYYYMMDD-XXXX` pattern.
* **WhatsApp Redirect Confirmation**: Converts successful purchases into a formatted WhatsApp text message template sent to Nezus' customer line:
  ```text
  ¡Hola Nezus! Acabo de realizar un pedido en la web:
  Nº de Orden: NZ-20260709-1234
  Cliente: María García
  Total: S/ 180.00
  Detalle: Collar Elegancia Dorada x1 ...
  ```

---

## 3. Custom Headless CMS: Nezus Experience Studio

The back-office includes a visual editor located at `/admin/studio` that manages layout configuration dynamically without code deploys:

* **Theme Token Designer**: Modifies primary/secondary HSL colors, radius scales, serif and sans typography fonts, and base layouts.
* **Homepage Sections Builder**: Toggles section visibilities and padding heights, and drag-and-drops layouts to swap rendering orders.
* **Hero Slider & Promociones**:
  * Direct slides customization (overlay brightness, title masks, action triggers, video backgrounds).
  * Promos counters configuration (counters, coupon codes).
* **Versioning & Scheduled Launches**:
  * Keeps up to 50 auto-saved draft states locally for undo/redo actions.
  * DB logs published states in `studio_versions` to allow simple rollbacks.
  * Scheduler queue (`studio_scheduled_publishes`) automatically activates theme updates at specified future dates.

---

## 4. User Profiles & Admin Operations

* **Identity context**: Custom authentication wrapper with auto-updating profiles table.
* **Admin Dashboard**: Located at `/admin`. Includes widgets for tracking revenue logs, inventory updates, processing reviews, updating order states, and setting up coupon codes.
