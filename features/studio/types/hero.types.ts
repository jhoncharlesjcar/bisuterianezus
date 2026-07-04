// features/studio/types/hero.types.ts

export interface HeroSlide {
  id: string
  image: string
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
