"use client"

import { useCallback } from "react"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"

// The page stays readable before hydration. Only animate content entering from
// below, once, and leave restored scroll positions and anchor jumps alone.
export function useScrollReveal() {
  const { config: { motion } } = useStudioConfig()
  return useCallback((node: HTMLElement | null) => {
    if (!node || !motion.enabled || !motion.scrollTrigger || !window.IntersectionObserver || !node.animate) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reduced.matches || node.getBoundingClientRect().top < window.innerHeight) return

    let animation: Animation | undefined
    const finish = () => animation?.cancel()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (reduced.matches || entry.boundingClientRect.top < 0 ||
          node.matches(":focus-within") || node.closest(":target") || node.parentElement?.closest("[data-reveal]")) return

      const transforms: Record<string, string> = {
        title: "translateY(50%)",
        category: "translateX(-8%)",
        carousel: "translateX(2%)",
        campaign: "translateY(10%)",
      }
      const transform = transforms[node.dataset.reveal ?? ""] ?? "none"
      animation = node.animate(
        [{ opacity: 0, transform }, { opacity: 1, transform: "none" }],
        { duration: motion.defaultDuration * 1000, easing: "ease-in-out" }
      )
      node.addEventListener("focusin", finish, { once: true })
      reduced.addEventListener("change", finish, { once: true })
      animation.onfinish = animation.oncancel = () => {
        node.removeEventListener("focusin", finish)
        reduced.removeEventListener("change", finish)
        animation = undefined
      }
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      finish()
    }
  }, [motion.enabled, motion.scrollTrigger, motion.defaultDuration])
}
