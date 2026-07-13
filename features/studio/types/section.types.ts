// features/studio/types/section.types.ts

export type SectionId =
  | 'hero'
  | 'about'
  | 'lookbook'
  | 'collections'
  | 'promotions'
  | 'products'
  | 'testimonials'
  | 'newsletter'
  | 'instagram'
  | 'videoCommerce'
  | 'footer'

export interface SectionConfig {
  id: SectionId
  visible: boolean
  order: number
  title?: string
  subtitle?: string
  background?: string
  paddingTop?: string
  paddingBottom?: string
  customProps?: Record<string, unknown>
}

export interface SectionsConfig {
  sections: SectionConfig[]
}
