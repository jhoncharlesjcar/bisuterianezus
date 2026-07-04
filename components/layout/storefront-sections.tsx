'use client'
// components/layout/storefront-sections.tsx
// Renders homepage sections dynamically using the slot pattern to mix Server and Client components.

import React from 'react'
import { useStudioConfig } from '@/features/studio/components/shell/studio-preview-provider'

interface StorefrontLayoutWrapperProps {
  hero: React.ReactNode
  collections: React.ReactNode
  products: React.ReactNode
  about: React.ReactNode
  lookbook: React.ReactNode
  promotions: React.ReactNode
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
        {props.testimonials}
        {props.newsletter}
      </>
    )
  }

  // Sort sections by their configured order
  const sortedSections = [...config.sections.sections].sort((a, b) => a.order - b.order)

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
        if (section.id === 'about') {
          return (
            <div key={section.id} style={sectionStyles}>
              {slot}
            </div>
          )
        }

        return <React.Fragment key={section.id}>{slot}</React.Fragment>
      })}
    </>
  )
}
