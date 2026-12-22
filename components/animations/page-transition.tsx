"use client"

import { motion, MotionConfig, useReducedMotion } from "framer-motion"
import { usePathname } from "next/navigation"
import { useRef, type ReactNode } from "react"

/**
 * D9: Page transition wrapper with Framer Motion.
 * Fades in between client-side route changes. The first page load is rendered visible
 * straight from the server (no `opacity: 0` in the HTML), so content paints immediately,
 * LCP is not delayed and visitors without JavaScript still see the page.
 * Excluded for admin routes to avoid generic repetitive transitions (ST-03).
 */
export function PageTransition({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const reduced = useReducedMotion()
    const firstPathname = useRef(pathname)
    const hasNavigated = useRef(false)
    if (pathname !== firstPathname.current) hasNavigated.current = true

    // ST-03: Skip animation for admin routes
    if (pathname.startsWith("/admin")) {
        return <>{children}</>
    }

    return (
        <MotionConfig reducedMotion="user">
            <motion.div
                key={pathname}
                data-storefront=""
                initial={hasNavigated.current && !reduced ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
            >
                {children}
            </motion.div>
        </MotionConfig>
    )
}
