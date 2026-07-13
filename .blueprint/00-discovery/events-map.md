# ⚡ Events Map — Browser Events & Messages Directory

This document details the window-level events, cross-origin communication messages, auth listeners, and layout observers configured in Nezus.

---

## 1. CMS Editor Canvas Communication Events

Nezus Experience Studio uses custom messages to communicate with the storefront iframe:

* **`NEZUS_PREVIEW_READY`** (Child ➔ Parent):
  * **Trigger**: Triggered in the storefront layout's `useEffect` when the page finishes loading.
  * **Code**: `window.parent.postMessage({ type: 'NEZUS_PREVIEW_READY' }, '*')`
  * **Action**: Signals to the parent window that the iframe is ready to receive configurations.
* **`NEZUS_STUDIO_UPDATE`** (Parent ➔ Child):
  * **Trigger**: Triggered in the editor when layout parameters change (e.g. margin updates).
  * **Throttling**: Zustand updates are throttled to a 32ms delay (~30 FPS) before being sent.
  * **Action**: Updates the storefront configuration state and dynamically injects new CSS variables into the document head.

---

## 2. Authentication State Events

* **`onAuthStateChange`**:
  * **Trigger**: Fires when a user logs in, logs out, or refreshes their session.
  * **Code**:
    ```typescript
    supabase.auth.onAuthStateChange(async (_event, session) => { ... })
    ```
  * **Action**: Updates user session state in the Auth Context and queries the `profiles` table to load corresponding profile details.

---

## 3. Intersection & Layout Observers

* **Sticky CTA IntersectionObserver**:
  * **Trigger**: Fires when the main add-to-cart button on the product details page scrolls out of the viewport.
  * **Code**:
    ```typescript
    const observer = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0 }
    )
    ```
  * **Action**: Shows or hides the sticky purchase drawer at the bottom of the screen on mobile devices.
* **Canvas ResizeObserver**:
  * **Trigger**: Fires when the preview container in the editor changes width.
  * **Action**: Updates scale values dynamically to adjust the iframe preview size.

---

## 4. Animation & Scroll Triggers

* **GSAP ScrollTrigger**:
  * **Trigger**: Fires when sections or titles enter the viewport during scrolling.
  * **Action**: Executes entry transitions and reveals text character-by-character.
* **Swarovski Logo Transition**:
  * **Trigger**: Fires on page scroll.
  * **Action**: Fades out the giant brand logo on the homepage hero and fades in the header menu logo.
