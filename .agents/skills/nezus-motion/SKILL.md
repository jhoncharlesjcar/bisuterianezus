---
name: nezus-motion
description: Guidelines for the Nezus custom motion identity. Enforces delicate, slow, editorial transitions, mask reveals, subtle parallax, staggers, and discrete hovers. Excludes Hero and Header sections.
---

# Nezus Motion Design System & Animation Guidelines

This skill defines the visual identity, physics, and performance constraints for all animations on the Nezus fine jewelry platform. Every copilot must strictly adhere to these rules.

---

## 1. Golden Rule & Brand Direction
* **Artisanal Luxury over Cold Technology**: Nezus is a fine jewelry brand. Do not copy technological, snappy animations (like Apple's). Movement must feel slow, refined, and organic—like the play of light on fine metals.
* **No Generic Animations**: Avoid standard fade-ins, exaggerated scale zooms, or playful bounce effects.
* **Exclusion Zones**: Under no circumstances modify animations on the **Hero** or **Header** sections.

---

## 2. Motion Tokens & Physics

### A. Durations
* **Snappy (150ms)**: Micro-interactions (hovers, tooltips, active states).
* **UI Component (300ms)**: Navigation drawers, dropdowns, accordions.
* **Reveal (600ms)**: Dynamic card entrances, modals.
* **Cinematic (1200ms)**: Large photo reveals, mask sweeps.

### B. Easings
* **Signature Reveal**: `cubic-bezier(0.16, 1, 0.3, 1)` (Power4 Out). Rapid start, long luxurious deceleration.
* **Signature Flow**: `cubic-bezier(0.76, 0, 0.24, 1)` (Ease-in-out). Perfectly symmetric, zero abrupt starts.
* **Overshoot / Bounce**: Strictly prohibited on titles, text, images, and buttons. Only subtle back ease allowed on fine decorative lines (`back.out(1.2)`).

---

## 3. Title Animations (Editorial Mask Reveal)
* **Zero Rotation**: No Z-axis fan rotation or Y-axis coin spin.
* **Effect**: Characters must slide up vertically (`y: "100%"` to `y: "0%"`) and fade in (`opacity: 0` to `1`) inside an `overflow-hidden` container.
* **Parameters**: `duration: 1.1s`, `stagger: 0.03s`, `ease: "power3.out"`.

---

## 4. Image & Campaign Photo Animations

### A. Mask Reveals
* **Effect**: Photos must emerge using vertical mask sweeps (`clip-path: inset(0% 0% 100% 0%)` to `inset(0% 0% 0% 0%)`).
* **Parameters**: `duration: 1.5s`, `ease: "power3.out"`.

### B. Parallax
* **Subtle Travel**: Capped vertical travel range between `5%` and `8%` inside the frame (`yPercent: -5` to `5%` or `-8%` to `8%`).
* **Compositor Guard**: Containers must be `overflow-hidden` with the inner image scaled to `1.12` or scaled `112%` using inset padding (`inset: -10%` with `w-120% h-120%`) to prevent empty edges.
* **Scrubbing**: Enforce `scrub: 1.2` or `1.5` to damp scroll movement.

---

## 5. Stagger & Hover Rules

### A. Delicate Stagger
* Grid collections, cards, and columns must fade and lift in sequence.
* Stagger delay range: `0.05s` to `0.08s` per element, progressing left-to-right (horizontal) or top-to-bottom (vertical).

### B. Discrete Hovers
* **Micro-Zoom**: Image hover zoom is capped at `1.02` (2% scale). Must transition slowly (`1800ms`) with `$ease-out-premium`.
* **Details / Buttons**: Interactive items (like Quick Buy buttons) slide up softly (`y: 8` to `0`) and fade in.
* **No Bounces**: Avoid spring bounces on hovers.

---

## 6. ScrollTrigger & Performance Rules

### A. Viewport Gatillado
* **Standard trigger**: `start: "top 85%"`, `toggleActions: "play none none reverse"`.
* **No Text Scrub**: Never link typography animations directly to scroll progress (scrub). They must play to completion once triggered to maintain legibility.

### B. GPU Performance Rules
* **Only animate Transform and Opacity**: Bypasses browser layout/paint phases.
* **Composite Layering**: Force GPU layers on animated letters and moving photos using `transform-gpu` or `will-change: transform, opacity`.
* **Rectangular clipPath**: Enforce `inset()` for clip-path reveals, as it is highly optimized on the GPU. Avoid complex custom SVGs or radial clipPaths.
