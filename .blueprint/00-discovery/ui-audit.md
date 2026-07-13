# 🎨 UI Audit — Design System & Visual Integrity

This document presents a technical audit of the visual components, styling rules, typography hierarchy, responsive behaviors, and accessibility markers in Nezus.

---

## 1. Design Tokens & Styling (Tailwind CSS v4)

Nezus implements Tailwind CSS v4, loading styling parameters and configuration variables through the direct CSS declarations in [globals.css](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/globals.css):

### A. Color Palette (OKLCH Color Space)
The color design is built using modern OKLCH coordinates to guarantee color accuracy and smooth CSS color blending:
* **Background Light**: `oklch(0.98 0.01 60)` (A soft warm-white eggshell color).
* **Background Dark**: `oklch(0.08 0.01 60)` (Deep luxury obsidian/charcoal).
* **Primary Foreground**: `oklch(0.12 0.01 60)` (Pure ink black, high contrast text).
* **Secondary / Accent Gold**: `oklch(0.72 0.12 75)` (Artisanal Swarovski satin gold).
* **Destructive Alert**: `oklch(0.577 0.245 27.325)` (Refined red).

### B. Typography: Unified Novarese Brand Typeface
The typography system is unified. The custom luxury typeface **NovareseStd** is set as the default across both sans-serif and serif tags:
* `--font-sans`: `'NovareseStd', serif`
* `--font-serif`: `'NovareseStd', serif`
* `--font-swarovski`: `"NovareseStd", "ITC Novarese Pro Medium", "system-ui", sans-serif`
* **Execution**: Headers are set to `font-serif font-light tracking-normal`, projecting a clean, luxury editorial feel reminiscent of fashion print magazines.

### C. Spacing System
* The spacing system uses standard tailwind spacing, but layout sections are constrained to `max-w-[1600px]`.
* Padding heights are compressed to maintain tight editorial control (e.g. `py-10 md:py-16 lg:py-20` on sections, which is highly consistent).

---

## 2. Visual Hierarchy & Content Flow

* **Full-Bleed Continuities**:
  * Sections like the about block and promotions container are styled as `w-full` with no margins, preventing visual break lines.
  * Structural padding uses `pb-0` at section endings to merge imagery directly into the next content block (e.g., Lookbook transitioning directly into Testimonials).
* **Swarovski Logo Scroll Transition**:
  * The large brand emblem on the homepage hero fades out and shifts upwards on scroll, while the header menu's mini logo fades in synchronously. This avoids layout jumps.

---

## 3. Responsive Adaptations (Mobile-First Constraints)

* **Testimonials Layout**:
  * Desktop (`lg:basis-1/4`): Renders 4 columns.
  * Tablet (`md:basis-1/3`): Renders 3 columns.
  * Mobile (`basis-1/2`): Renders 2 columns side-by-side with smaller font sizes to prevent line wraps.
* **Product Card Grid**:
  * Mobile uses `px-1` margins on the main container to push product details and cards directly to the edge of the viewport.
  * Desktop uses `px-4 md:px-8 lg:px-12` margins to maintain comfortable visual breathing room.
* **Product Card Mobile Carousel**:
  * On mobile devices, product cards display images as a horizontal scroll snap carousel.
  * On desktop, the card shows a single image and provides navigation arrows on hover, avoiding layout clutter on small screens.

---

## 4. Accessibility Audit (A11y)

* **Positives**:
  * The color contrast between text and background is high.
  * Inputs and buttons use focus outlines (`focus-visible:ring-2 focus-visible:ring-black`).
* **Technical Debt & Violations**:
  * **Interactive Element Roles**: Several buttons (e.g., Quick Add, image carousel buttons, tab triggers) use plain `div` or `button` tags but lack appropriate screen-reader descriptors like `aria-expanded` or `aria-controls`.
  * **Focus Outlines on SVGs**: Some decorative icons inside buttons trigger visual focus boundaries that are not properly aligned.
  * **Text Scaling**: Setting the base font sizes to rigid tailwind classes could cause layout overlapping if a user increases their browser font size settings.
