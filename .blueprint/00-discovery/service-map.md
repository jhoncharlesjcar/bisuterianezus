# 🗺️ Service Map — Architecture Services & APIs

This document maps the core database systems, authentication modules, API endpoints, server actions, and external integrations in the Nezus platform.

---

## 1. Database Service (Supabase PostgreSQL)

The database schema is organized into three functional scopes:

| Table Name | Functional Area | Key Relationships & Indexes |
| :--- | :--- | :--- |
| `products` | E-commerce Catalog | References `categories(id)`. Indexes: `idx_products_category`, `idx_products_slug`. |
| `categories` | E-commerce Taxonomies | Unique slug values. |
| `reviews` | Customer Reviews | References `products(id)`, `auth.users(id)`. Indexes: `idx_reviews_product`, `idx_reviews_user`. |
| `review_votes` | Review Engagement | References `reviews(id)`, `auth.users(id)`. Unique constraint on `(review_id, user_id)`. |
| `inventory_logs` | Inventory Logs | References `products(id)`. Indexes: `idx_inventory_logs_product`, `idx_inventory_logs_created`. |
| `orders` | Sales | References `auth.users(id)`. Indexes: `idx_orders_number`, `idx_orders_status`. |
| `order_items` | Sales Details | References `orders(id)`, `products(id)`. Index: `idx_order_items_order`. |
| `order_tracking` | Shipping Logs | References `orders(id)`. Index: `idx_order_tracking_order`. |
| `coupons` | Discounts | Unique code values. Indexes: `idx_coupons_code`, `idx_coupons_active`. |
| `coupon_usage` | Discounts Usage | References `coupons(id)`, `auth.users(id)`. Indexes: `idx_coupon_usage_coupon`. |
| `wishlists` | Customer Engagement | References `auth.users(id)`, `products(id)`. Index: `idx_wishlists_user`. |
| `profiles` | Identities Profiles | References `auth.users(id)`. |
| `admin_roles` | Identities Permissions | References `auth.users(id)`. Index: `idx_admin_roles_user`. |
| `studio_config` | Studio CMS | Unique key config blocks. Index: `idx_studio_config_key`. |
| `studio_drafts` | Studio CMS | Unique `(key, created_by)` config blocks. |
| `studio_versions` | Studio CMS | Historical snapshots. Index: `idx_studio_versions_created`. |
| `studio_themes` | Studio CMS | Custom theme presets. |
| `studio_media` | Studio CMS | References `auth.users(id)`. Index: `idx_studio_media_type`. |
| `studio_scheduled_publishes` | Studio CMS | References `auth.users(id)`. Index: `idx_studio_scheduled_publish_at`. |

---

## 2. Authentication & Authorization Service (Supabase Auth)

* **Account Management**:
  * Email and password registration handles user creation.
  * Successful registration automatically creates a matching record in the `profiles` table.
* **Session Lifecycle**:
  * Authentication sessions are managed using JWT tokens stored in browser cookies.
  * Logout clears these cookies via `/api/auth/logout` and redirects users to `/`.
* **Access Rules**:
  * Route middleware intercepts requests to `/admin/*` and `/perfil/*`.
  * Middleware validates credentials and queries `admin_roles` to restrict admin route access. `admin_roles` is the only source of truth; `profiles.role` is deprecated and grants nothing (2026-09-23).

---

## 3. Dynamic Storefront APIs (Next.js Route Handlers)

Nezus implements Route Handlers under `/app/api/` for operations requiring backend verification:

* **`/api/orders` (POST)**:
  * Processes cart checkout items and creates orders.
  * Uses the Supabase Admin client to bypass RLS for guest checkouts, preventing client-side credentials exposure.
* **`/api/orders/[id]` (GET)**:
  * Retrieves details and tracking logs for an order.
  * Enforces ownership checks: registered user orders require matching JWT sessions (or admin roles), while guest orders are validated via UUID tokens.
* **`/api/search` (GET)**:
  * Builds dynamic products database queries.
  * Accepts search queries, filters (categories, price ranges, stock status), sorting configurations, and pagination limits.

---

## 4. Server Actions (Experience Studio Controller)

Experience Studio updates layout configurations using Next.js Server Actions:

* **`config.actions.ts`**:
  * `getPublishedConfig()`: Fetches the active configuration from the database.
  * `publishConfig()`: Sanitizes configuration values to prevent Stored XSS, creates a historical snapshot, and triggers storefront revalidations.
* **`draft.actions.ts`**:
  * Manages draft configurations for admin users.
* **`pages.actions.ts`**:
  * Fetches dynamic pages by slug and manages dynamic templates.
* **`publish.actions.ts`**:
  * Handles the scheduled publish queue to deploy visual changes at future dates.

---

## 5. Asset Optimization (Cloudinary Engine)

* **Image Resizing**: The `optimizeCloudinaryUrl` utility rewrites Cloudinary image paths to dynamically apply formatting (`f_auto`), quality limits (`q_auto`), and size limits (`w_1000`), optimizing load times.
