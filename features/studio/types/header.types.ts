// features/studio/types/header.types.ts

export interface HeaderConfig {
  height: string            // e.g. '72px'
  sticky: boolean
  transparent: boolean      // transparent on hero scroll
  glassEffect: boolean
  blurAmount: string        // e.g. '12px'
  showSearch: boolean
  showWishlist: boolean
  showCart: boolean
  showUser: boolean
  showClubNezus: boolean
  logoSize: 'sm' | 'md' | 'lg'
  padding: string           // e.g. '0 2rem'
}
