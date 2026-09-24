# 💸 Technical Debt & Code Audit — Senior Auditor Report

This document presents a technical audit of code duplication, coupling, scalability issues, security vulnerabilities, performance bottlenecks, and accessibility gaps in Nezus.

---

## 1. Critical Technical Debt (Crítico)

### 1.1 RLS Security Vulnerability in Scheduled Publishes
* **File**: [supabase/studio_scheduled_publishes.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_scheduled_publishes.sql)
* **Description**: Row Level Security (RLS) policies for the `studio_scheduled_publishes` table check `TO authenticated USING (true)` for SELECT, INSERT, UPDATE, and DELETE.
* **Technical Impact**: Any registered customer (authenticated role) can read, insert, modify, or delete upcoming scheduled layout and promotion changes.
* **Commercial Impact**: Risk of unauthorized content modification or site defacement, leading to loss of brand trust.

### 1.2 Missing Database Table Definition
* **File**: [features/studio/actions/pages.actions.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/actions/pages.actions.ts)
* **Description**: Server actions query the `studio_pages` table, but its SQL schema definition is missing from the database setup scripts.
* **Technical Impact**: Initializing the database from scratch fails to create the `studio_pages` table, causing query errors on dynamic routes.
* **Commercial Impact**: Disrupts developers attempting to spin up testing environments, delaying updates and feature rollouts.

---

## 2. High-Priority Technical Debt (Alto)

### 2.1 Lack of SQL Transaction Control on Checkout API
* **File**: [app/api/orders/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/route.ts)
* **Description**: The order API handler performs sequential database inserts: first into `orders`, then into `coupon_usage`, and finally into `order_items`.
* **Technical Impact**: If order item insertion fails, the parent order is created but left without items, creating orphaned records.
* **Commercial Impact**: Causes lost catalog inventory sync, missing data on ordered items, and order processing delays.

### 2.2 Framework Duplication (GSAP and Framer Motion)
* **File**: [components/ui/text-reveal.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/text-reveal.tsx), [components/ui/animated-title.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/animated-title.tsx)
* **Description**: The project imports and uses both GSAP and Framer Motion for text reveals and page transitions.
* **Technical Impact**: Inflates JavaScript bundle sizes (~90KB combined) and splits transitions between two different engines, making maintenance more complex.
* **Commercial Impact**: Decreases page load speeds, increasing bounce rates and creating inconsistent animation aesthetics.

### 2.3 Blocking Database Queries on Layout Load
* **File**: [app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)
* **Description**: The storefront layout executes a blocking database query (`getPublishedConfig`) on every page request. (Las publicaciones programadas ya no corren aquí: se movieron al cron `/api/cron/scheduled-publishes` el 2026-09-23.)
* **Technical Impact**: Increases server response times and the Time to First Byte (TTFB).
* **Commercial Impact**: Harms search engine rankings (SEO) and increases bounce rates due to delayed page rendering.

---

## 3. Medium-Priority Technical Debt (Medio)

### 3.1 Client-Side Querying in Store Catalog
* **File**: [app/tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx)
* **Description**: The catalog page queries and loads all matching products client-side via Supabase client requests.
* **Technical Impact**: If the catalog grows, fetching thousands of products at once will cause network and rendering lag.
* **Commercial Impact**: Degrades search experience on mobile devices and slow connections, impacting sales conversions.

### 3.2 Free-Text Inputs in Checkout Address Fields
* **File**: [app/checkout/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/checkout/page.tsx)
* **Description**: The checkout form uses a free-text input for the city field instead of using location data from [peru-locations.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/peru-locations.ts).
* **Technical Impact**: Prevents structured address validation, permitting typos.
* **Commercial Impact**: Leads to shipping errors, delivery failures, and increased customer support overhead.

### 3.3 Lack of Canonical Tags
* **File**: [app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)
* **Description**: Filtered store pages lack self-referential canonical tags in the document head.
* **Technical Impact**: Can cause search engines to index duplicate content for different filter combinations.
* **Commercial Impact**: Negatively impacts organic search rankings and search engine visibility.

---

## 4. Low-Priority Technical Debt (Bajo)

### 4.1 Hardcoded Image Widths in Cloudinary Optimizer
* **File**: [lib/utils.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/utils.ts)
* **Description**: The `optimizeCloudinaryUrl` utility hardcodes `w_1000` for all product image requests.
* **Technical Impact**: Mobile grids download larger images than necessary, while large desktop screens receive lower-resolution assets.
* **Commercial Impact**: Wastes mobile bandwidth and limits visual quality on large screens.

### 4.2 Accessibility & ARIA Gaps
* **File**: [features/products/product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx), [components/layout/header.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)
* **Description**: Interactive components like quick-view buttons, carousels, and dropdown panels lack screen-reader descriptors and ARIA tags.
* **Technical Impact**: Violates web accessibility standards (WCAG).
* **Commercial Impact**: Limits access for visually impaired users and can lead to compliance issues.
