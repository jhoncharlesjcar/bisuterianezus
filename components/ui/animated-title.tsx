"use client"

import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { cn } from "@/lib/utils"

interface AnimatedTitleProps {
  text: string
  className?: string
  theme?: "light" | "dark"
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
}

export function AnimatedTitle({ text, className, theme = "light", as: Tag = "h2" }: AnimatedTitleProps) {
  const reveal = useScrollReveal()
  return (
    <Tag
      ref={reveal}
      data-reveal="title"
      className={cn("font-serif whitespace-pre-line", theme === "light" ? "text-black" : "text-white", className)}
    >
      {text}
    </Tag>
  )
}
