# 💡 Opportunities — Technical & Commercial Enhancements

This document outlines high-priority opportunities to improve performance, security, SEO, and UX on the Nezus platform.

---

## 1. Security & Data Integrity Improvements

* **Secure Scheduled Publishing**:
  * **Opportunity**: Restrict RLS policies in `studio_scheduled_publishes` to users with verified administrator credentials, preventing unauthorized configuration changes.
* **Wrap Checkout in Database Transactions**:
  * **Opportunity**: Wrap the order creation and order items insertion in a SQL transaction block inside the Checkout API handler. This ensures that if any part of the process fails, the database rolls back, preventing orphaned order records.

---

## 2. Architecture & Performance Optimizations

* **Deprecate Framer Motion & Consolidate Animations**:
  * **Opportunity**: Transition all transitions (page transitions, image reveals, line reveals) to GSAP. This will reduce JavaScript bundle size and ensure consistent easing curves across the storefront.
* **Non-blocking Scheduled Publishing**:
  * **Estado**: Implementado. `runDueScheduledPublishes` ([features/studio/lib/scheduled-publish-runner.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/lib/scheduled-publish-runner.ts)) se ejecuta solo desde el cron de Vercel `/api/cron/scheduled-publishes` con el service role (2026-09-23).
* **Implement Server-Side Pagination**:
  * **Opportunity**: Update the store catalog to query products in pages (e.g. 24 products per request) rather than fetching the entire inventory at once. Combine this with skeleton placeholders (`/components/ui/skeleton-gold.tsx`) to improve Cumulative Layout Shift (CLS).

---

## 3. SEO & Semantic Web Enhancements

* **Self-Referential Canonical Links**:
  * **Opportunity**: Inject canonical links on filtering URLs (e.g. `/tienda?category=aretes`) to prevent search engines from indexing duplicate content.
* **BreadcrumbList Structured Data**:
  * **Opportunity**: Add Schema.org `BreadcrumbList` microdata alongside the visual breadcrumbs to enable rich Google snippets in search results.

---

## 4. Conversion & UX Iterations

* **Integrate Peru Locations Selectors in Checkout**:
  * **Opportunity**: The file [peru-locations.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/peru-locations.ts) is already defined in the project but is not used in checkout. Replacing the free-text `city` input with a structured dropdown selector using this location data will prevent spelling errors and simplify shipping logistics.
* **Authenticated Review Redirection**:
  * **Opportunity**: Update the authentication flow on product reviews so that when a guest logs in to write a review, they are automatically redirected back to the product details page they came from.
