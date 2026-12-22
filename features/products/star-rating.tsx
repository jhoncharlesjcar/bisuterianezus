"use client"

import { useId, useState, type Ref } from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingProps {
  rating: number
  maxRating?: number
  size?: "sm" | "md" | "lg"
  showValue?: boolean
  interactive?: boolean
  onRatingChange?: (rating: number) => void
  inputRef?: Ref<HTMLInputElement>
  className?: string
}

export function StarRating({
  rating, maxRating = 5, size = "md", showValue = false, interactive = false,
  onRatingChange, inputRef, className,
}: StarRatingProps) {
  const group = useId()
  const [hover, setHover] = useState<number | null>(null)
  const sizeClass = { sm: "size-3.5", md: "size-4", lg: "size-5" }[size]
  const values = Array.from({ length: maxRating }, (_, i) => i + 1)

  if (interactive) {
    return (
      <span className={cn("inline-flex", className)} onPointerLeave={() => setHover(null)}>
        {values.map(value => (
          <label key={value} className="grid size-11 cursor-pointer place-items-center"
            onPointerEnter={event => { if (event.pointerType === "mouse") setHover(value) }}>
            <input type="radio" name={group} value={value} checked={rating === value}
              ref={value === 1 ? inputRef : undefined}
              aria-label={value === 1 ? "1 estrella" : `${value} estrellas`}
              onChange={() => onRatingChange?.(value)}
              className="peer sr-only" />
            <Star aria-hidden strokeWidth={1.25} className={cn("size-7 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4",
              value <= (hover ?? rating) && "fill-current text-favorite")} />
          </label>
        ))}
      </span>
    )
  }

  const rounded = Number(rating.toFixed(1))
  const display = rounded.toFixed(1).replace(".", ",")
  return (
    <span role="img" aria-hidden={rating === 0} aria-label={`${display} de ${maxRating} estrellas`}
      className={cn("inline-flex items-center gap-0.5", className)}>
      {values.map(value => {
        const fraction = Math.max(0, Math.min(1, rounded - value + 1))
        return (
          <span key={value} className={cn("relative inline-flex", fraction > 0 && "text-favorite")}>
            <Star aria-hidden strokeWidth={1.35} className={cn(sizeClass, fraction === 1 && "fill-current")} />
            {fraction > 0 && fraction < 1 && (
              <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.round(fraction * 100)}%` }}>
                <Star aria-hidden strokeWidth={1.35} className={cn(sizeClass, "max-w-none fill-current")} />
              </span>
            )}
          </span>
        )
      })}
      {showValue && <span className="ml-1.5 font-semibold tabular-nums">{display}</span>}
    </span>
  )
}
