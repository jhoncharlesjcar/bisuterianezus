# ⚖️ Business Rules — Operations & Constraints Directory

This document catalogs the operational parameters, financial validations, security policies, and UI motion constraints enforced in Nezus.

---

## 1. E-commerce & Checkout Operations

* **Free Shipping Threshold**:
  * Free shipping is automatically applied to purchases totaling **S/ 150.00** or more.
  * For purchases below S/ 150.00, a shipping cost of **S/ 10.00** is applied.
* **Order Number Pattern**:
  * Order numbers must match the `NZ-[YYYYMMDD]-[4-digit random suffix]` pattern (e.g. `NZ-20260709-8432`).
* **WhatsApp Redirect Confirmation**:
  * Successful purchases redirect the client to `/pedido-confirmado?order=NZ-YYYYMMDD-XXXX`.
  * The page prompts the customer to send their order receipt to Nezus' customer support line (`+51935128673`) to coordinate payment verification.
* **Currency Formatting**:
  * Prices must be formatted in Peruvian Soles (PEN) using the `es-PE` locale.
* **Guest Checkout Paths**:
  * Guest orders bypass user authentication via RLS overrides in the API route. If an order is linked to a registered profile, access is restricted to the owning user or admins.

---

## 2. Row Level Security (RLS) Database Constraints

* **Products & Categories**:
  * Public read permissions are granted to all users.
  * Write permissions (INSERT, UPDATE, DELETE) are restricted to users with verified administrator accounts.
* **Product Reviews**:
  * Approved reviews (`status = 'approved'`) are visible to everyone.
  * Reviews under review are restricted to the author or administrators.
  * Creating reviews requires an active user session.
* **Shopping Wishlists**:
  * Users can only access and modify items in their own wishlist.
* **Studio Configuration drafts**:
  * Reading and writing draft configurations is restricted to authenticated administrator accounts.

---

## 3. Brand UI Motion Rules

Animations must follow the **Nezus Motion Design System**:

* **Artisanal Easing vs Snappy Tech**:
  * Snippy transitions (e.g., Apple-style animations) are prohibited. Motion must feel slow, editorial, and organic.
  * Springs, bounces, and rotation animations are prohibited on titles, buttons, and layouts.
* **Text Reveals (Mask sweeps)**:
  * Characters must slide up vertically (`y: "100%"` to `y: "0%"`) and fade in inside an `overflow-hidden` container over `1.1s` with a `0.03s` stagger.
* **Image Reveals**:
  * Images must emerge using vertical mask sweeps (`clip-path: inset(0% 0% 100% 0%)` to `inset(0% 0% 0% 0%)`) over `1.5s`.
* **Hover Zoom Limits**:
  * Hover zoom effects on product cards are capped at a scale of `1.02` (2%) and must transition smoothly over `1800ms`.
* **Scroll-Triggered Animating Fields**:
  * Typography animations must play to completion once triggered; linking text transitions directly to scroll progress (scrubbing) is prohibited.
* **GPU Compositing Layering**:
  * Animations must target GPU-accelerated properties (`transform`, `opacity`) and apply `transform-gpu` or `will-change` hints to avoid layout recalculations.
