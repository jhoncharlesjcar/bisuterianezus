# 🎯 Product Strategy — Gap Analysis & Migration Roadmap

This document compares the current architecture of Nezus against the target architecture required to build an enterprise-grade platform.

---

## 1. Architectural Comparison: Current vs. Target

The target architecture expands Nezus from a basic e-commerce system into an integrated **Experience and Commerce Platform** comprising seven core modules:

```mermaid
graph TD
    subgraph Target Architecture Modules
        ExpStudio["Experience Studio (CMS/Layouts)"]
        ThemeStudio["Theme Studio (CSS Tokens/Design System)"]
        MotionSys["Motion System (GSAP Unified Physics)"]
        SeoStudio["SEO Studio (Real-time Audit & Canonicals)"]
        MktStudio["Marketing Studio (Popups & Coupons Rules)"]
        AnaStudio["Analytics Studio (Conversion Funnel Tracking)"]
        AiStudio["AI Studio (Semantic Search & Recs)"]
    end
```

---

## 2. Gap Analysis

| Module Name | What Exists | What is Missing | What Must Be Redesigned | What Can Be Reused |
| :--- | :--- | :--- | :--- | :--- |
| **Experience Studio** | Slot pattern reordering, iframe preview via `postMessage`. | Page template wizards, multi-page layout controls. | Blocking layout publishes check in `layout.tsx`. | Zustand store engine, undo/redo mechanics, iframe postMessage communication. |
| **Theme Studio** | Selecting presets (Rose Gold, Luxury Black, Minimal). | Detailed custom CSS variables editor. | CSS custom variables parser to prevent layout shifts. | Dynamic CSS variables stylesheet injector. |
| **Motion System** | Framer Motion & GSAP animations. | Unified easing configurations, consistent scroll staggers. | Remove Framer Motion; rewrite all animations in GSAP. | `AnimatedTitle` vertical letter reveals. |
| **SEO Studio** | JSON-LD schema (Organization, Product), robots/sitemaps. | Dynamic canonical links, Breadcrumb schemas. | Auto-generated canonical tags based on active filters. | JSON-LD injection structures. |
| **Marketing Studio** | Coupons management, static newsletter popup. | Dynamic popup trigger rules, scheduling dashboard. | Promotions countdown scheduler. | Coupon code database validation. |
| **Analytics Studio** | Basic Vercel Analytics integration. | Event tracking dashboard, conversion funnel analytics. | None. | Root layout script injections. |
| **AI Studio** | None. | Semantic search API, product recommendations. | Database text search (`ilike` queries). | None. |

---

## 3. Migration Roadmap

```mermaid
gantt
    title Migration Roadmap to Target Architecture
    dateFormat  YYYY-MM-DD
    section Phase 1
    Security & DB Stability      :active, p1, 2026-07-09, 14d
    section Phase 2
    Performance & Motion Sync   :p2, after p1, 21d
    section Phase 3
    Studio Modules Expansion    :p3, after p2, 28d
    section Phase 4
    AI & Analytics Integration  :p4, after p3, 21d
```

### Phase 1: Security, DB Consistency & Transactions (Weeks 1-2)
* **Objective**: Establish a secure and stable database foundation.
* **Actions**:
  1. Fix `studio_scheduled_publishes` RLS policies to restrict write access to admin roles.
  2. Implement database transaction blocks inside the checkout API to prevent orphaned orders.
  3. Create SQL schema migration files for the `studio_pages` table.

### Phase 2: Performance, Animation & Catalog Optimization (Weeks 3-5)
* **Objective**: Improve Page Speed (TTFB, CLS, LCP) and unify animations.
* **Actions**:
  1. Move scheduled publishes checks from `layout.tsx` to an API endpoint triggered by a cron job.
  2. Implement server-side pagination and skeleton grid loading on the store catalog page.
  3. Remove Framer Motion, rewriting card animations and page transitions in GSAP.

### Phase 3: Studio & Marketing Modules Expansion (Weeks 6-9)
* **Objective**: Deliver Theme Studio and Marketing custom triggers.
* **Actions**:
  1. Build a custom tokens panel in the visual editor UI to manage colors, spacing, and typography.
  2. Implement dynamic trigger rules (e.g. exit intent, scroll depth) on the newsletter popup.
  3. Add Breadcrumb schemas and self-referential canonical tags to storefront pages.

### Phase 4: Analytics, AI & Advanced Integrations (Weeks 10-12)
* **Objective**: Implement tracking metrics and AI personalization.
* **Actions**:
  1. Build the Analytics Studio dashboard tracking checkout conversion funnels and product clicks.
  2. Integrate pgvector in Supabase to support semantic search and personalized product recommendations.
