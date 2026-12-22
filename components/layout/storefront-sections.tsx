'use client'
// components/layout/storefront-sections.tsx
// Renders homepage sections dynamically using the slot pattern to mix Server and Client components.

import React from 'react'
import { useStudioConfig } from '@/features/studio/components/shell/studio-preview-provider'

interface StorefrontLayoutWrapperProps {
  hero: React.ReactNode
  collections: React.ReactNode
  products: React.ReactNode
  aboutIntro: React.ReactNode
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
        {props.aboutIntro}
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

  // Missing sections (e.g. videoCommerce) are filled in by getPublishedConfig → withAllSections
  const sectionsList = [...config.sections.sections]

  const sortedSections = sectionsList.sort((a, b) => a.order - b.order)

  // Keep the introduction with About for custom layouts. Never reveal a hidden Studio section.
  const visible = sortedSections.filter(section => section.visible)
  const leadIntro = visible[0]?.id === "hero" && visible[1]?.id === "collections"
    && visible.some(section => section.id === "about")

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
            {section.id === "about" && !leadIntro && <React.Fragment key="intro">{props.aboutIntro}</React.Fragment>}
            <React.Fragment key="content">{slot}</React.Fragment>
            {section.id === "hero" && leadIntro && <React.Fragment key="intro">{props.aboutIntro}</React.Fragment>}
          </div>
        )
      })}
    </>
  )
}

