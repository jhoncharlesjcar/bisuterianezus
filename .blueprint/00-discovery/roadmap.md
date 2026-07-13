# 🗺️ Master Roadmap — Enterprise Planning Strategy

This document defines the structured phases, timelines, dependency trees, and implementation sequences required to scale the Nezus storefront and CMS.

---

## 1. Project Phases & Planning Logs

```mermaid
gantt
    title Master Roadmap Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1: Security & DB Stability
    Task 1: RLS Fixes            :active, p1_1, 2026-07-09, 3d
    Task 2: studio_pages table   :active, p1_2, after p1_1, 4d
    Task 3: Transactional checkout:active, p1_3, after p1_2, 7d
    section Phase 2: Performance & GSAP
    Task 1: Non-blocking scheduler:p2_1, after p1_3, 5d
    Task 2: Catalog pagination   :p2_2, after p2_1, 7d
    Task 3: Deprecate Framer Motion:p2_3, after p2_2, 9d
    section Phase 3: UX & SEO Polish
    Task 1: Location dropdowns    :p3_1, after p2_3, 7d
    Task 2: Canonicals & Breadcrumbs:p3_2, after p3_1, 7d
    Task 3: Review redirects      :p3_3, after p3_2, 7d
    section Phase 4: Localization & AI
    Task 1: Multi-language schemas:p4_1, after p3_3, 10d
    Task 2: Multi-currency formatting:p4_2, after p4_1, 7d
    Task 3: Vector search indexing:p4_3, after p4_2, 11d
```

---

## 2. Phase-by-Phase Technical Breakdown

### Phase 1: Security, Data Integrity & Database Stability (Semanas 1-2)
* **Goal**: Establish a secure, consistent data layer.
* **Priority**: Critical.
* **Dependencies**: None.
* **Estimated Time**: 14 Days.
* **Risks**: None.
* **Affected Documents**:
  * [supabase/studio_scheduled_publishes.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_scheduled_publishes.sql)
  * [app/api/orders/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/route.ts)
  * Missing SQL migration scripts.
* **Impact**: Blocks unauthorized CMS modifications, prevents orphaned checkout orders, and allows clean local database initializations.
* **Correct Implementation Sequence**:
  1. Fix RLS policies on `studio_scheduled_publishes` to restrict write permissions to verified admin roles.
  2. Create a SQL migration file for the `studio_pages` table.
  3. Modify order creation API endpoints to use database transactions.

---

### Phase 2: Performance, Animation & Catalog Optimization (Semanas 3-5)
* **Goal**: Optimize page speed (TTFB, CLS, LCP) and consolidate animations.
* **Priority**: High.
* **Dependencies**: Completion of Phase 1 database consistency.
* **Estimated Time**: 21 Days.
* **Risks**: Breaking entrance animations on page transitions, temporary layout styling shifts during Framer Motion deprecation.
* **Affected Documents**:
  * [app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)
  * [app/tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx)
  * [components/ui/text-reveal.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/text-reveal.tsx)
  * [components/animations/page-transition.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/animations/page-transition.tsx)
  * [features/products/product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx)
* **Impact**: Improves TTFB, eliminates layout shifts on catalog loading, and reduces client-side JS bundle weights by ~30KB.
* **Correct Implementation Sequence**:
  1. Move scheduled publishes checks from the storefront layout to an API worker.
  2. Implement server-side pagination on the store catalog page.
  3. Replace Framer Motion with GSAP for card transitions, text reveals, and page transitions.

---

### Phase 3: UX & SEO Polish (Semanas 6-8)
* **Goal**: Increase checkout completion rates and search visibility.
* **Priority**: Medium.
* **Dependencies**: Completion of Phase 2 performance optimizations.
* **Estimated Time**: 21 Days.
* **Risks**: Mismatches in location formatting during checkout integrations, search crawler index fluctuations.
* **Affected Documents**:
  * [app/checkout/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/checkout/page.tsx)
  * [app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)
  * [features/products/product-details.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx)
* **Impact**: Decreases shipping address spelling errors, prevents indexing duplication on filters pages, and improves Google Rich Snippets clicks.
* **Correct Implementation Sequence**:
  1. Replace the free-text checkout city input with dropdown selectors populated by [peru-locations.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/peru-locations.ts).
  2. Inject canonical links on dynamic store URLs.
  3. Add Breadcrumb schemas and post-login redirection rules for user reviews.

---

### Phase 4: Localization, Personalization & Multi-Tenant Scaling (Semanas 9-12)
* **Goal**: Prepare the platform for international markets, multi-vendor support, and AI search engines.
* **Priority**: Low.
* **Dependencies**: Completion of Phase 3 SEO and layout updates.
* **Estimated Time**: 28 Days.
* **Risks**: High complexity in database schema migrations, potential data mismatches during multi-currency conversions.
* **Affected Documents**:
  * [lib/types.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/types.ts)
  * [supabase/schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql)
  * [app/api/search/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/search/route.ts)
* **Impact**: Enables international catalog expansions and semantic product searches.
* **Correct Implementation Sequence**:
  1. Modify product and category database schemas to support multi-language translation fields.
  2. Add currency exchange tables and multi-currency formatting to the checkout flow.
  3. Integrate pgvector in Supabase to support semantic search and personalized product recommendations.
  4. Partition configurations with tenant scoping IDs to support multi-tenant scaling.
