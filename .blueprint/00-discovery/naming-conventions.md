# ✏️ Naming Conventions — File & Code Styling Rules

This document outlines the naming conventions and structure patterns enforced in the Nezus codebase.

---

## 1. Directory & File Naming Conventions

* **Pages & Routing (Next.js)**:
  * Directories must use lower-case kebab-case (e.g. `/tienda`, `/club-nezus`).
  * Dynamic parameters must be enclosed in square brackets (e.g. `/producto/[slug]`).
  * Catch-all dynamic routes must use dynamic parameters: `/[slug]`.
* **Components**:
  * React component files must use lowercase kebab-case (e.g. `product-card.tsx`, `quick-view-modal.tsx`).
  * Component exports must use PascalCase (e.g. `export function ProductCard`, `export function Testimonials`).
* **Server Actions**:
  * Server action files must be placed inside an `actions` directory and suffix `.actions.ts` (e.g. `config.actions.ts`, `pages.actions.ts`).
  * Exports must use camelCase (e.g. `export async function getPublishedConfig()`).
* **Context & Utility files**:
  * Context files must suffix `-context.tsx` (e.g. `cart-context.tsx`).
  * Utility helper files must suffix `-utils.ts` or `.ts` (e.g. `admin-utils.ts`, `utils.ts`).

---

## 2. Database Schema Naming Conventions

* **Tables**:
  * Table names must use lowercase snake_case in plural form (e.g. `products`, `wishlists`, `admin_roles`).
  * Studio tables must prefix `studio_` (e.g. `studio_config`, `studio_drafts`).
* **Columns**:
  * Column names must use lowercase snake_case (e.g. `low_stock_threshold`, `compare_at_price`, `image_url`).
  * Primary keys must be named `id` and defaults to UUID generation.
  * Foreign keys must suffix `_id` (e.g. `category_id`, `user_id`).
* **Indexes**:
  * Database index names must prefix `idx_` followed by the table and column name (e.g. `idx_products_category`, `idx_orders_status`).
* **Triggers & Functions**:
  * Custom database function names must use lowercase snake_case (e.g. `decrement_stock_on_order()`).
  * Trigger names must describe their action and target table (e.g. `decrement_stock`, `order_status_tracking`).
