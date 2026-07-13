# 👥 UX Audit — Conversion Rate & Flow Optimization

This document presents a User Experience audit of the Nezus storefront, evaluating conversion points, interface friction, and page flow logic.

---

## 1. Storefront Experience & Flow Audits

### 1.1 Homepage (Editorial Visual Experience)
* **Experience**: High-end fashion editorial presentation. The Swarovski logo transition provides continuity, and layout sections follow a logical hierarchy (Hero ➔ Collections Grid ➔ Best Sellers Carousel ➔ Brand Philosophy ➔ Lookbook ➔ Testimonials ➔ Contact Form).
* **Friction**: The carousel of featured products autoplays by default. While this showcases items, it can be distracting if it moves while a user is reading a card.
* **Conversion Impact**: Good. The "Ver toda la colección" CTA is placed directly below the carousel.

### 1.2 Store Catalog (`/tienda`)
* **Experience**: Side drawers contain filters (left) and sorting options (right). The dynamic price slider updates the product counts in real-time.
* **Friction**: The page fetches products dynamically on the client side. While it provides quick updates, the initial loading spinner disrupts the editorial layout.
* **Conversion Impact**: Good. Filter controls are sized appropriately for touch targets on mobile (`h-12` and `px-[10px]`).

### 1.3 Product Details (`/producto/[slug]`)
* **Experience**: Implements a clean layout. Includes a sticky purchasing bar that docks at the bottom of the viewport on mobile devices when the main add button scrolls out of view.
* **Friction**: The WhatsApp query template button points to a general link (`Hola, me interesa el producto...`). It does not dynamically attach the product thumbnail or variant details.
* **Conversion Impact**: High. Direct WhatsApp integration is popular in target Latin American markets (Peru) for finishing transactions.

---

## 2. Conversion Funnel & Checkout Audit

### 2.1 Shopping Cart Slide-out
* **Experience**: Standard slide drawer. Items can be added or updated with instant visual totals feedback.
* **Friction**: There is no "Cart page" fallback; all cart management happens in the slide drawer. If a browser crashes or clears its cache, guest carts are lost.

### 2.2 Checkout Flow (`/checkout`)
* **Experience**: Forms are structured as a clean, single-page checklist. The payment method radio selector highlights active options (Yape, Plin, Transfer, COD).
* **Friction**: If a user's cart becomes empty (e.g. if their session times out or they delete all items in another tab), the page redirects them to `/tienda` without a warning message.

### 2.3 Order Confirmation (`/pedido-confirmado`)
* **Experience**: Clearly lists the generated order code (`NZ-YYYYMMDD-XXXX`) and displays a summary of the delivery address. It provides a prominent WhatsApp button to send proof of payment.
* **Friction**: The WhatsApp button relies on the user clicking it to finalize verification. If the user closes the confirmation page without clicking, the order remains in a "pending payment" state in the database until manual follow-up occurs.

---

## 3. High-Priority Friction Points & UX Opportunities

1. **Review Flow Authentication Gap**:
   * To leave a product review, users must be logged in. If they click "Escribir reseña" while logged out, they are prompted to log in but are not automatically redirected back to the product details page afterwards.
2. **Missing Address Validation**:
   * The checkout city field is a free-text input. Users can type typos (e.g. "Lma" instead of "Lima"), which can lead to shipping validation errors.
3. **Cart Stock Validation**:
   * Users can select quantities in the cart that exceed current database stock. Stock validation only occurs at order submission, which can cause late-checkout errors.
