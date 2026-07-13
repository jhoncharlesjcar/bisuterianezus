# 🗄️ Supabase Audit — Database Schema & Security Analysis

This document evaluates the database design, data integrity triggers, row-level security (RLS) configurations, and indices in Supabase.

---

## 1. Relational Integrity & Schema Design

Nezus implements a PostgreSQL schema in Supabase divided into two areas:
1. **Core E-commerce** ([schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql)): Relational tables for catalog (`categories`, `products`), customer actions (`reviews`, `review_votes`, `wishlists`), and transaction workflows (`orders`, `order_items`, `order_tracking`, `coupons`, `coupon_usage`).
2. **Headless CMS Engine** ([studio_schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_schema.sql)): Tables for active configurations (`studio_config`), drafts (`studio_drafts`), historical snapshots (`studio_versions`), presets (`studio_themes`), and file assets (`studio_media`).

### Critical Integrity Triggers
* **Automatized Date Stamp**: `update_updated_at_column()` triggers updates on `updated_at` timestamps on row modifications.
* **Auto-generated Order Tracking Log**: `create_order_tracking_on_status_change()` automatically appends shipping updates to the `order_tracking` log on status edits (e.g., `pending` ➔ `processing` ➔ `shipped`).
* **Inventory Control Protection**: `decrement_stock_on_order()` decrements product stock and records an entry in `inventory_logs` when a new line is written to `order_items`.

---

## 2. Row Level Security (RLS) Policy Audit

While RLS is active on all tables, there are critical security issues in the policy declarations:

### ⚠️ CRITICAL VULNERABILITY: Scheduled Publishes Exposure
* **File**: [studio_scheduled_publishes.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_scheduled_publishes.sql)
* **RLS Policies**:
  ```sql
  CREATE POLICY "Permitir lectura a usuarios autenticados" ON studio_scheduled_publishes FOR SELECT TO authenticated USING (true);
  CREATE POLICY "Permitir insercion a usuarios autenticados" ON studio_scheduled_publishes FOR INSERT TO authenticated WITH CHECK (true);
  CREATE POLICY "Permitir actualizacion a usuarios autenticados" ON studio_scheduled_publishes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  CREATE POLICY "Permitir borrado a usuarios autenticados" ON studio_scheduled_publishes FOR DELETE TO authenticated USING (true);
  ```
* **Impact**: These policies grant full permissions to *any* authenticated user. Since customers who register are labeled as `authenticated`, any logged-in buyer can insert, overwrite, or delete scheduled layouts and promotions.
* **Remedy**: Modify policies to validate admin roles (e.g. `EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())`).

---

## 3. Database Indexes Efficiency

The schema defines indexes for query execution paths:
* **Foreign Keys**: Indexing on `products(category_id)`, `reviews(product_id)`, and `orders(user_id)` prevents sequential scans on joins.
* **Unique Constraints**: Unique constraints on `review_votes(review_id, user_id)` and `wishlists(user_id, product_id)` enforce business rules and build underlying index maps.
* **Partial Indexes**:
  * `idx_studio_scheduled_publish_at` uses a filter `WHERE status = 'pending'`. This optimizes checking for pending published updates.

---

## 4. Technical Gaps & Schema Inconsistencies

1. **Missing Table definition in Scripts**:
   * The `studio_pages` table is used in [pages.actions.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/actions/pages.actions.ts) but is missing from SQL setup files. Creating a database from scratch using schema files will result in table-not-found exceptions on dynamic slug paths.
2. **Missing Cascade Constraints on inventory_logs**:
   * `inventory_logs` references `auth.users(id)` without cascade rules. If a administrator account is deleted, the query will fail with referential constraint errors.
