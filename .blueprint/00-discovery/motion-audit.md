# 🎭 Motion Audit — Animation System & Performance Analysis

This document evaluates the design, physics settings, frameworks, and rendering costs of animations in Nezus.

---

## 1. Core Framework Overlap (GSAP vs. Framer Motion)

The project suffers from framework duplication:
* **GSAP (GreenSock)**: Configured in components like [AnimatedTitle](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/animated-title.tsx) and [featured-products-content.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/featured-products-content.tsx) for text reveals, card displays, and grid loads.
* **Framer Motion**: Active in components like [text-reveal.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/text-reveal.tsx), [page-transition.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/animations/page-transition.tsx), [product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx), and [product-details.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx).
* **Impact**:
  * **Bundle Overhead**: Loading both `@gsap/react`/`gsap` (~60KB gzipped) and `framer-motion` (~30KB gzipped) increases the initial page load bundle.
  * **Visual Inconsistency**: Easing curves are split between GSAP parameters (`power3.out`, `power2.out`) and Framer Motion Bezier arrays (`[0.25, 0.4, 0, 1]`, `[0.16, 1, 0.3, 1]`), creating subtle differences in animation speeds.

---

## 2. Nezus Motion Rules Alignment Audit

An audit against the [Nezus Motion Guidelines](file:///c:/Users/Usuario/Desktop/nezus-website-main/.agents/skills/nezus-motion/SKILL.md) reveals several inconsistencies:

### A. Title Reveals
* **Guideline**: Text reveal animations must use vertical mask splits without Z/Y rotation (`duration: 1.1s`, `stagger: 0.03s`, `ease: "power3.out"`).
* **Implementation**:
  * `AnimatedTitle` (GSAP) complies by splitting letters, setting initial values to `{opacity: 0, y: "100%"}` and animating them up inside an `overflow-hidden` wrapper.
  * `TextReveal` (Framer Motion) splits by *word* rather than *character* and animates with `{y: "80%", opacity: 0}` using a custom cubic-bezier, leading to different visual timings on elements.

### B. Image Reveals (Mask Sweeps)
* **Guideline**: Photos must emerge using vertical mask sweeps (`clip-path: inset(0% 0% 100% 0%)` to `inset(0% 0% 0% 0%)`, `duration: 1.5s`, `ease: "power3.out"`).
* **Implementation**:
  * The store product grid in [tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx) uses a GSAP reveal.
  * However, individual product card images in [product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx) use Framer Motion's `<AnimatePresence>` for image changes, which does not match the vertical sweep guidelines.

### C. Hover States
* **Guideline**: Image hover zoom is capped at `1.02` (2% scale) with an `1800ms` transition.
* **Implementation**:
  * `ProductCard` implements a CSS scale transition: `transition-transform duration-[2s] ease-[cubic-bezier(0.25,0.4,0,1)] group-hover/image:scale-103`.
  * The zoom scale is `1.03` (3%), which slightly exceeds the guideline limit (`1.02`).

---

## 3. Rendering & GPU Performance Audit

* **Animated Properties**:
  Animations primarily target GPU-accelerated attributes (`opacity`, `transform` / `translate-y`), avoiding layout recalculation costs.
* **Composite Layering**:
  * `AnimatedTitle` uses `transform-gpu` and explicit CSS styling (`will-change: transform, opacity`) to prompt GPU layering.
  * Many Framer Motion elements lack explicit `will-change` properties, which can result in temporary rendering stutters on lower-end mobile devices.
* **ScrollTrigger Duplication**:
  * Every instance of `AnimatedTitle` registers its own GSAP `ScrollTrigger`.
  * For pages with multiple headers, this creates multiple ScrollTrigger listeners. A container-level stagger reveal would improve scroll performance.
