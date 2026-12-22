"use client"

import type { ReactNode } from "react"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"

export function RevealItem({ children }: { children: ReactNode }) {
  const reveal = useScrollReveal()
  return <li ref={reveal} data-reveal="category">{children}</li>
}
