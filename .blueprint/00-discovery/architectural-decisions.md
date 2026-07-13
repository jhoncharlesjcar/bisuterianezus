# 🏛️ Architectural Decisions — ADR Log

This document records the architectural decisions, design choices, and technical trade-offs in the Nezus platform.

---

## ADR 01: Next.js App Router for Hybrid Layouts

* **Status**: Accepted
* **Context**: The storefront requires fast page loads and search indexing, while the CMS needs dynamic, real-time page building and reordering capabilities.
* **Decision**: We use Next.js App Router with React Server Components (RSC) to render static skeletons, and use client-side slot wrappers (`StorefrontLayoutWrapper`) to dynamically reorder and render sections on the client.
* **Consequences**:
  * Good SEO and fast initial page loads (low TTFB on cached pages).
  * Enables real-time visual layouts edits without requiring full-page rebuilds.
  * Adds client-side layout processing overhead to parse configurations.

---

## ADR 02: Supabase Serverless Backend & Row Level Security

* **Status**: Accepted
* **Context**: Building and hosting a custom backend infrastructure would increase development complexity and operational overhead.
* **Decision**: We use Supabase (PostgreSQL, Auth, Storage) for backend database, user sessions, and image storage. Access control is enforced using Row Level Security (RLS) policies.
* **Consequences**:
  * Eliminates the need for a dedicated backend API service.
  * Simplifies user registration, login, and profile management.
  * Security is dependent on RLS policies; misconfigured RLS rules can expose database records.

---

## ADR 03: Zustand for CMS Editor State Management

* **Status**: Accepted
* **Context**: Experience Studio requires tracking complex configuration edits, managing viewport states, and supporting undo/redo actions.
* **Decision**: We use Zustand with the `subscribeWithSelector` middleware to manage state in the visual editor.
* **Consequences**:
  * Simple, decoupled state management without the boilerplate of Redux.
  * Easily implements transaction tracking for undo/redo actions (capped at 50 updates).
  * State updates must be throttled to prevent performance issues during fast edits.

---

## ADR 04: WhatsApp Direct Checkout Integration

* **Status**: Accepted
* **Context**: Incorporating payment gateways (Stripe, Paypal) in the Peruvian market can add checkout friction and transaction fees.
* **Decision**: We use a direct WhatsApp checkout flow: the application generates orders in the database and redirects customers to WhatsApp with pre-filled messages to finalize payments manually.
* **Consequences**:
  * Minimizes purchase friction and transaction processing fees.
  * Payment verification is manual, requiring customer support to verify receipts.

---

## ADR 05: Cloudinary Dynamic Image Scale Hooks

* **Status**: Accepted
* **Context**: Product images are high-resolution assets that can slow down page loading times.
* **Decision**: We route product images through Cloudinary and use a utility helper (`optimizeCloudinaryUrl`) to dynamically apply formatting, quality limits, and size boundaries.
* **Consequences**:
  * Optimizes image weight, improving page load speeds and performance scores.
  * Hardcoding image widths can limit optimization on high-DPI desktop screens and small mobile devices.
