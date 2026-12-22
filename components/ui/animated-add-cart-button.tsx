"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AnimatedAddToCartButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isAdding?: boolean
}

export function AnimatedAddToCartButton({
  className,
  isAdding,
  disabled,
  children,
  ...props
}: AnimatedAddToCartButtonProps) {
  return (
    <Button
      className={cn("relative overflow-visible transition-colors duration-300", className)}
      disabled={disabled || isAdding}
      {...props}
    >
      <span className="z-10 flex w-full flex-wrap items-center justify-center gap-y-1">
        {children}
      </span>

      {/* The dropping item (a premium gold dot representing jewelry) */}
      {isAdding && (
        <span aria-hidden className="cart-button-item-drop pointer-events-none absolute top-1/2 left-1/2 z-50 size-4 rounded-full bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.5)] motion-reduce:hidden" />
      )}
    </Button>
  )
}
