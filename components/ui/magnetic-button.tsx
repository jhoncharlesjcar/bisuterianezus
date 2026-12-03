'use client'

import { useRef } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"

interface MagneticButtonProps {
    children: React.ReactNode
    className?: string
    strength?: number
    onClick?: () => void
}

export function MagneticButton({
    children,
    className,
    strength = 0.3,
    onClick,
}: MagneticButtonProps) {
    const ref = useRef<HTMLDivElement>(null)

    // Motion values for raw cursor position offsets
    const x = useMotionValue(0)
    const y = useMotionValue(0)

    // Spring configurations for smooth physical feel (Luxury editorial - no bounce)
    const springConfig = { stiffness: 150, damping: 25, mass: 0.5 }
    const xSpring = useSpring(x, springConfig)
    const ySpring = useSpring(y, springConfig)

    // Inner element offset (transformed from outer values)
    const xInner = useTransform(xSpring, (val) => val * 0.3)
    const yInner = useTransform(ySpring, (val) => val * 0.3)

    const handleMouse = (e: React.MouseEvent) => {
        if (!ref.current) return
        const { clientX, clientY } = e
        const { left, top, width, height } = ref.current.getBoundingClientRect()
        const middleX = clientX - (left + width / 2)
        const middleY = clientY - (top + height / 2)
        x.set(middleX * strength)
        y.set(middleY * strength)
    }

    const reset = () => {
        x.set(0)
        y.set(0)
    }

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            onClick={onClick}
            style={{ x: xSpring, y: ySpring }}
            className={cn("inline-block cursor-pointer", className)}
        >
            <motion.div style={{ x: xInner, y: yInner }}>
                {children}
            </motion.div>
        </motion.div>
    )
}
