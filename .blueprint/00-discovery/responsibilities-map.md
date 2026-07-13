# 🏢 Responsibilities Map — Folders, Components & Features

This document details the responsibilities, dependencies, and structural domains of folders, components, and features in the Nezus platform.

---

## 1. Directory Responsibilities

The root directories partition the codebase into distinct structural responsibilities:

* **`/app` (Routing & APIs)**:
  * **Responsibility**: Defines dynamic/static storefront layouts, administrative back-office dashboards, and server-side API endpoints.
  * **Key Boundaries**: Only manages page initialization, route parameters, and metadata generation. Business logic is delegated to the `/features` directory.
* **`/components` (Layout & Shared UI)**:
  * **Responsibility**: Holds layout modules (Header, Footer, providers) and presentation components (atomic inputs, carousel slides, sheets).
  * **Key Boundaries**: UI primitives are presentational only and must not contain domain-specific business logic.
* **`/features` (Encapsulated Domain Modules)**:
  * **Responsibility**: Contains modular business logic folders (`studio`, `products`, `brand`, `cart`) grouping related pages, hooks, types, and actions.
  * **Key Boundaries**: Communication across different modules must occur through global contexts (`CartContext`, `WishlistContext`) or typed interfaces in `lib/`.
* **`/lib` (Core Infrastructure)**:
  * **Responsibility**: Manages global React Contexts (auth, cart, wishlist, search), Supabase SDK client configurations, and central TypeScript interfaces.
  * **Key Boundaries**: Contains application-wide configurations and must not import features from the `/features` space.
* **`/supabase` (Database Migrations & Schemas)**:
  * **Responsibility**: Defines table schemas, initial seed data, RLS security configurations, and PostgreSQL trigger functions.

---

## 2. Feature Responsibilities

* **Experience Studio (CMS)**:
  * **Responsibility**: Provides drag-and-drop page editing and real-time preview updating.
  * **Encapsulation**: Lives in `features/studio`. It manages its own state using Zustand (`studio-store.ts`) and interacts with `studio_*` database tables.
* **Product Catalog & Search**:
  * **Responsibility**: Manages catalog grids, filtering sidebars, search index matches, and user reviews.
  * **Encapsulation**: Lives in `features/products`. It interfaces with the `products`, `categories`, and `reviews` tables in Supabase.
* **Cart, Checkout & Conversion**:
  * **Responsibility**: Manages cart state updates, validation checks, and checkout order creation.
  * **Encapsulation**: Lives in `features/cart` (cart UI) and `app/checkout` (checkout page). It updates the `orders` and `order_items` tables via POST requests to `/api/orders`.
* **User Authentication & Profiles**:
  * **Responsibility**: Manages user registration, secure login sessions, and customer profile updates.
  * **Encapsulation**: Lives in `lib/auth-context.tsx`. It interfaces with the `profiles` table in Supabase.

---

## 3. Core Component Responsibilities

* **`StorefrontLayoutWrapper`**:
  * **Responsibility**: Dynamic slot grid mapping. It reads layout sequences from the CMS configuration state and dynamically reorders storefront sections on the client.
* **`ProductCard`**:
  * **Responsibility**: Renders product information and thumbnails. It provides quick-add triggers and wishlist toggles, and launches the product details modal.
* **`ProductDetails`**:
  * **Responsibility**: Displays single product descriptions and galleries. It handles quantity adjustments, cart additions, and provides direct WhatsApp contact links.
* **`StudioCanvas`**:
  * **Responsibility**: Manages the iframe editor workspace. It handles postMessage event listeners, 32ms event throttling, and iframe reload overrides.
* **`AnimatedTitle`**:
  * **Responsibility**: Splits headings into characters and applies GSAP vertical mask transitions on scroll.
