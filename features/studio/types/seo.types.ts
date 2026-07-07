// features/studio/types/seo.types.ts

export interface PageSeoConfig {
  path: string
  title: string
  description: string
  canonical?: string
  robots?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  twitterCard?: 'summary' | 'summary_large_image'
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  jsonLd?: Record<string, unknown>
}

export interface SeoConfig {
  siteName: string
  siteDescription: string
  defaultOgImage: string
  twitterHandle?: string
  googleSiteVerification?: string
  canonicalDomain?: string
  keywords?: string
  jsonLdOrganization?: boolean
  jsonLdProduct?: boolean
  robotsTxt?: string
  pages: PageSeoConfig[]
}
