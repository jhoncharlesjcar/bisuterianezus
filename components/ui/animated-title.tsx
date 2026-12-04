"use client"

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { cn } from "@/lib/utils"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

interface AnimatedTitleProps {
  text: string
  className?: string
  theme?: "light" | "dark"
  duration?: number
  stagger?: number
  ease?: string
  delay?: number
  resetKey?: number
  enableScrollTrigger?: boolean
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
}

export function AnimatedTitle({
  text,
  className,
  theme = "light",
  duration = 1.1,
  stagger = 0.03,
  ease = "power3.out",
  delay = 0,
  resetKey = 0,
  enableScrollTrigger = true,
  as: Tag = "h2",
}: AnimatedTitleProps) {
  const containerRef = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      if (!containerRef.current) return

      const letters = containerRef.current.querySelectorAll(".letter-anim")
      if (!letters.length) return

      // Set initial transparent/invisible state and vertical translation (shifted down)
      gsap.set(letters, {
        opacity: 0,
        y: "100%",
      })

      const scrollTriggerConfig = enableScrollTrigger
        ? {
            trigger: containerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          }
        : undefined

      // Animate each letter to its final opacity and position (slide up)
      gsap.to(letters, {
        opacity: 1,
        y: "0%",
        duration: duration,
        stagger: stagger,
        ease: ease,
        delay: delay,
        scrollTrigger: scrollTriggerConfig,
      })
    },
    { scope: containerRef, dependencies: [resetKey, duration, stagger, ease, delay, text, enableScrollTrigger] }
  )

  // Split text by lines to preserve layout structural styling (\n)
  const lines = text.split("\n")

  return (
    <Tag
      ref={containerRef as any}
      className={cn(
        "font-serif leading-tight tracking-wide select-none",
        theme === "light" ? "text-black" : "text-white",
        className
      )}
      style={{ perspective: "1000px" }} // Enables genuine tridimensional Y-rotation depth
    >
      {/* Screen readers and search engines get the sentence; the letter animation is decorative */}
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block overflow-hidden py-1" aria-hidden="true">
          {line.split(" ").map((word, wordIdx) => (
            <span key={wordIdx} className="inline-block whitespace-nowrap mr-[0.25em]">
              {Array.from(word).map((char, charIdx) => (
                <span
                  key={charIdx}
                  className="letter-anim inline-block origin-center transform-gpu"
                  style={{ 
                    backfaceVisibility: "visible",
                    willChange: "transform, opacity"
                  }}
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}
