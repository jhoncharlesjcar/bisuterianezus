// features/studio/types/promotions.types.ts

export interface PromotionSlide {
  id: string
  title: string
  subtitle: string
  description: string
  link: string
  image_url: string
  countdown_date?: string
  show_countdown?: boolean
}

export interface PromotionsConfig {
  promotions: PromotionSlide[] // List of promotions (exactly 3)
}
