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

export const SECTION_LABELS: Record<SectionId, string> = {
  hero:          'Hero',
  about:         'Sobre Nosotros',
  lookbook:      'Lookbook',
  collections:   'Colecciones',
  promotions:    'Promociones',
  videoCommerce: 'Video Commerce',
  products:      'Productos',
  testimonials:  'Testimonios',
  newsletter:    'Newsletter',
  instagram:     'Instagram',
  footer:        'Footer',
}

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
