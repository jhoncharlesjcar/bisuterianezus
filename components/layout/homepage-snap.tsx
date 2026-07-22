"use client"

import { useEffect } from "react"

/**
 * Applies the `homepage-snap` class to <html> on mount so that
 * scroll-snap rules in globals.css only activate on the homepage.
 * Cleans up on unmount (route change away from /).
 */
export function HomepageSnap() {
  useEffect(() => {
    document.documentElement.classList.add("homepage-snap")
    return () => {
      document.documentElement.classList.remove("homepage-snap")
    }
  }, [])

  return null
}
