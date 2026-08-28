"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AnimatedAddToCartButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isAdding?: boolean
}

export function AnimatedAddToCartButton({
  className,
  isAdding,
  children,
  onClick,
  ...props
}: AnimatedAddToCartButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  // Sync external loading state with internal animation state
  useEffect(() => {
    if (isAdding) {
      setIsAnimating(true)
      const timer = setTimeout(() => {
        setIsAnimating(false)
      }, 2450) // Duration of CSS animation
      return () => clearTimeout(timer)
    }
  }, [isAdding])

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isAnimating && onClick) {
      onClick(e)
    }
  }

  return (
    <Button
      className={cn(
        "relative overflow-visible transition-all duration-300",
        className
      )}
      onClick={handleClick}
      {...props}
    >
      <div className="flex items-center justify-center w-full z-10">
        {children}
      </div>

      {/* The dropping item (a premium gold dot representing jewelry) */}
      {isAnimating && (
        <div className="absolute left-1/2 top-1/2 pointer-events-none cart-button-item-drop z-50">
          <div className="w-4 h-4 bg-[#D4AF37] rounded-full shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
        </div>
      )}
    </Button>
  )
}
