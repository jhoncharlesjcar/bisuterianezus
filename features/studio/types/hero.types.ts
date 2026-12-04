// features/studio/types/hero.types.ts

export interface HeroSlide {
  id: string
  image: string
  /** Optional art-directed image (or .mp4) for phones; falls back to `image` */
  mobileImage?: string
  /** Text alternative for the image; empty means decorative */
  imageAlt?: string
  /** CSS object-position, e.g. "50% 30%": the part of the image that must stay in frame */
  focalPoint?: string
  mobileFocalPoint?: string
  title: string
  subtitle?: string
  ctaText: string
  ctaHref: string
  secondaryCtaText?: string
  secondaryCtaHref?: string
  textPosition: 'left' | 'center' | 'right'
  overlayOpacity: number
}

export interface HeroConfig {
  slides: HeroSlide[]
  autoplay: boolean
  autoplayDelay: number        // ms, e.g. 5000
  transitionDuration: number   // ms, e.g. 800
  transitionType: 'fade' | 'slide' | 'zoom'
  parallaxEnabled: boolean
  height: string               // e.g. '100vh', '80vh'
}
