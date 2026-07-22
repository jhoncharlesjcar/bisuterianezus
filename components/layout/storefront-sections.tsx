'use client'
// components/layout/storefront-sections.tsx
// Renders homepage sections dynamically using the slot pattern to mix Server and Client components.

import React, { useRef, useEffect } from 'react'
import { useStudioConfig } from '@/features/studio/components/shell/studio-preview-provider'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

/**
 * Editorial mask reveal wrapper.
 * Applies a vertical clip-path sweep (bottom→up) on scroll,
 * simulating the unveiling of a luxury magazine page.
 * Hero and newsletter are excluded from this effect.
 */
function SectionReveal({ children, sectionId }: { children: React.ReactNode; sectionId: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const excludedSections = ['hero', 'newsletter']

  useEffect(() => {
    if (!ref.current || excludedSections.includes(sectionId)) return

    // Verify if the user prefers reduced motion for accessibility
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mediaQuery.matches) {
      ref.current.style.clipPath = 'none'
      return
    }

    // Initialize clip-path via JS on mount. This ensures the section remains
    // fully visible by default if JS is disabled or fails to load (Progressive Enhancement).
    ref.current.style.clipPath = 'inset(100% 0% 0% 0%)'

    // ST-01: Safety timeout — force reveal if GSAP fails to animate within 3s
    let revealed = false
    const safetyTimer = setTimeout(() => {
      if (!revealed && ref.current) {
        ref.current.style.clipPath = 'inset(0% 0% 0% 0%)'
      }
    }, 3000)

    let ctx: gsap.Context | undefined
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          ref.current,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.4,
            ease: 'power3.out',
            onComplete: () => { revealed = true },
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 90%',
              toggleActions: 'play none none none',
            },
          }
        )
      }, ref)
    } catch (err) {
      console.warn('SectionReveal: GSAP animation failed, forcing reveal', err)
      if (ref.current) {
        ref.current.style.clipPath = 'inset(0% 0% 0% 0%)'
      }
      revealed = true
    }

    return () => {
      clearTimeout(safetyTimer)
      ctx?.revert()
    }
  }, [sectionId])

  if (excludedSections.includes(sectionId)) {
    return <>{children}</>
  }

  return (
    <div ref={ref}>
      {children}
    </div>
  )
}

interface StorefrontLayoutWrapperProps {
  hero: React.ReactNode
  collections: React.ReactNode
  products: React.ReactNode
  about: React.ReactNode
  lookbook: React.ReactNode
  promotions: React.ReactNode
  videoCommerce?: React.ReactNode
  testimonials: React.ReactNode
  newsletter: React.ReactNode
}

export function StorefrontLayoutWrapper(props: StorefrontLayoutWrapperProps) {
  const { config } = useStudioConfig()

  // Fallback to default ordering if config isn't loaded yet
  if (!config.sections || !config.sections.sections) {
    return (
      <>
        {props.hero}
        {props.collections}
        {props.products}
        {props.about}
        {props.lookbook}
        {props.promotions}
        {props.videoCommerce}
        {props.testimonials}
        {props.newsletter}
      </>
    )
  }

  // Sort sections by their configured order
  let sectionsList = [...config.sections.sections]

  // Inject videoCommerce dynamically if missing from database configurations
  if (!sectionsList.some((s) => s.id === 'videoCommerce')) {
    const promotionsIndex = sectionsList.findIndex((s) => s.id === 'promotions')
    const promotionsOrder = promotionsIndex !== -1 ? sectionsList[promotionsIndex].order : 5
    
    // Shift all subsequent sections' order to insert videoCommerce after promotions
    sectionsList = sectionsList.map((s) => {
      if (s.order > promotionsOrder) {
        return { ...s, order: s.order + 1 }
      }
      return s
    })

    sectionsList.push({
      id: 'videoCommerce',
      visible: true,
      order: promotionsOrder + 1,
    } as any)
  }

  const sortedSections = sectionsList.sort((a, b) => a.order - b.order)

  return (
    <>
      {sortedSections.map((section) => {
        if (!section.visible) return null

        const slot = props[section.id as keyof StorefrontLayoutWrapperProps]
        if (!slot) return null

        const sectionStyles: React.CSSProperties = {
          paddingTop:    section.paddingTop    || undefined,
          paddingBottom: section.paddingBottom || undefined,
          background:    section.background    || undefined,
        }

        // Apply wrapper padding/background style if customized in Builder
        return (
          <div key={section.id} style={sectionStyles}>
            <SectionReveal sectionId={section.id}>
              {slot}
            </SectionReveal>
          </div>
        )
      })}
    </>
  )
}

