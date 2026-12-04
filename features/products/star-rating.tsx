"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingProps {
    rating: number
    maxRating?: number
    size?: "sm" | "md" | "lg"
    showValue?: boolean
    interactive?: boolean
    onRatingChange?: (rating: number) => void
    className?: string
}

export function StarRating({
    rating,
    maxRating = 5,
    size = "md",
    showValue = false,
    interactive = false,
    onRatingChange,
    className,
}: StarRatingProps) {
    const sizeClasses = {
        sm: "h-3 w-3",
        md: "h-4 w-4",
        lg: "h-5 w-5",
    }

    const handleClick = (newRating: number) => {
        if (interactive && onRatingChange) {
            onRatingChange(newRating)
        }
    }

    const label = `Valoración: ${rating.toFixed(1).replace(".0", "")} de ${maxRating} estrellas`

    const stars = Array.from({ length: maxRating }, (_, index) => {
        const starValue = index + 1
        const isFilled = starValue <= Math.round(rating)
        const isPartial = starValue > rating && starValue - 1 < rating
        const icon = (
            <>
                <Star
                    aria-hidden="true"
                    className={cn(
                        sizeClasses[size],
                        isFilled || isPartial ? "fill-favorite text-favorite" : "fill-none text-black/30"
                    )}
                />
                {isPartial && (
                    <span className="absolute inset-0 overflow-hidden" style={{ width: `${(rating % 1) * 100}%` }}>
                        <Star aria-hidden="true" className={cn(sizeClasses[size], "fill-favorite text-favorite")} />
                    </span>
                )}
            </>
        )

        if (!interactive) {
            return <span key={index} className="relative inline-flex">{icon}</span>
        }
        return (
            <button
                key={index}
                type="button"
                role="radio"
                aria-checked={starValue === Math.round(rating)}
                aria-label={`${starValue} ${starValue === 1 ? "estrella" : "estrellas"}`}
                onClick={() => handleClick(starValue)}
                className="relative cursor-pointer p-0.5 hover:scale-110 transition-transform motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
                {icon}
            </button>
        )
    })

    return (
        <div className={cn("flex items-center gap-0.5", className)}>
            {interactive ? (
                <div role="radiogroup" aria-label="Tu valoración" className="flex items-center gap-0.5">{stars}</div>
            ) : (
                <span role="img" aria-label={label} className="flex items-center gap-0.5">{stars}</span>
            )}
            {showValue && (
                <span className="ml-1 text-sm font-medium text-black/60" aria-hidden="true">
                    {rating.toFixed(1)}
                </span>
            )}
        </div>
    )
}
