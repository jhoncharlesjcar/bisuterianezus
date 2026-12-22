import { useEffect } from "react"

/** Keep a direct link aligned while the storefront loads content above it. */
export function useInitialAnchor(id: string) {
  useEffect(() => {
    if (location.hash !== `#${id}`) return
    const target = document.getElementById(id)
    if (!target) return

    const events = new AbortController()
    const align = () => {
      const inset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
      if (Math.abs(target.getBoundingClientRect().top - inset) > 2) {
        target.scrollIntoView({ behavior: "instant" })
      }
    }
    const observer = new ResizeObserver(align)
    const stop = () => {
      observer.disconnect()
      events.abort()
    }

    // Never pull someone back after they start reading or navigating.
    for (const event of ["wheel", "pointerdown", "keydown", "touchstart", "hashchange"]) {
      window.addEventListener(event, stop, { passive: true, signal: events.signal })
    }
    observer.observe(document.body)
    window.addEventListener("load", align, { once: true, signal: events.signal })
    return stop
  }, [id])
}
