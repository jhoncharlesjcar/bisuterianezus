// features/studio/types/studio.types.ts
// Master type that composes all Studio sub-configs

import type { ThemeConfig } from './theme.types'
import type { HeroConfig } from './hero.types'
import type { HeaderConfig } from './header.types'
import type { SectionsConfig, SectionId } from './section.types'
import type { MotionConfig } from './motion.types'
import type { SeoConfig } from './seo.types'
import type { FooterConfig } from './footer.types'
import type { AnalyticsConfig } from './analytics.types'
import type { CategoriesConfig } from './categories.types'
import type { PromotionsConfig } from './promotions.types'

export type { ThemeConfig, HeroConfig, HeaderConfig, SectionsConfig, SectionId, MotionConfig, SeoConfig, FooterConfig, AnalyticsConfig, CategoriesConfig, PromotionsConfig }

// ─── Studio Modules ───────────────────────────────────────────────────────────
export type StudioModule =
  | 'theme'
  | 'header'
  | 'hero'
  | 'categories'
  | 'promotions'
  | 'sections'
  | 'layout'
  | 'motion'
  | 'media'
  | 'seo'
  | 'analytics'
  | 'footer'
  | 'versions'
  | 'publish'
  | 'video-commerce'

export interface StudioVideo {
  id: string
  title: string
  source: 'tiktok' | 'reels' | 'shorts' | 'custom'
  video_url: string
  external_id: string
  thumbnail_url: string
  status: 'draft' | 'published' | 'archived'
  publish_at: string
  product_ids: string[]
}

// ─── Studio Viewport ──────────────────────────────────────────────────────────
export type ViewportSize = 'desktop' | 'tablet' | 'mobile'

export interface ViewportDimensions {
  width: number
  label: string
  icon: string
}

export const VIEWPORT_SIZES: Record<ViewportSize, ViewportDimensions> = {
  desktop: { width: 1440, label: 'Desktop', icon: 'monitor' },
  tablet:  { width: 768,  label: 'Tablet',  icon: 'tablet' },
  mobile:  { width: 390,  label: 'Mobile',  icon: 'smartphone' },
}

// ─── Full Studio Config ───────────────────────────────────────────────────────
export interface StudioConfig {
  theme: ThemeConfig
  header: HeaderConfig
  hero: HeroConfig
  categories: CategoriesConfig
  promotions: PromotionsConfig
  sections: SectionsConfig
  motion: MotionConfig
  seo: SeoConfig
  footer: FooterConfig
  analytics: AnalyticsConfig
}

// ─── Studio Draft (persisted to Supabase) ────────────────────────────────────
export interface StudioDraftEntry {
  key: keyof StudioConfig
  value: StudioConfig[keyof StudioConfig]
  updatedAt: string
}

// ─── Studio Version ───────────────────────────────────────────────────────────
export interface StudioVersion {
  id: string
  configSnapshot: StudioConfig
  label?: string
  autoSaved: boolean
  createdBy?: string
  createdAt: string
}

// ─── Studio Theme Preset ──────────────────────────────────────────────────────
export interface StudioThemePreset {
  id: string
  name: string
  slug: string
  previewColor: string
  config: ThemeConfig
  isSystem: boolean
}

// ─── Studio Permissions ───────────────────────────────────────────────────────
export const STUDIO_PERMISSIONS: Record<string, StudioModule[]> = {
  admin: [
    'theme', 'header', 'hero', 'sections',
    'layout', 'motion', 'media', 'seo', 'video-commerce',
  ],
  super_admin: [
    'theme', 'header', 'hero', 'sections',
    'layout', 'motion', 'media', 'seo',
    'analytics', 'versions', 'publish', 'video-commerce',
  ],
}

// ─── History Entry ────────────────────────────────────────────────────────────
export interface HistoryEntry {
  timestamp: number
  key: keyof StudioConfig
  before: StudioConfig[keyof StudioConfig]
  after: StudioConfig[keyof StudioConfig]
  description: string
}
