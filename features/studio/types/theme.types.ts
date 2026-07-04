// features/studio/types/theme.types.ts

export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  background: string
  foreground: string
  muted: string
  border: string
}

export interface ThemeTypography {
  fontSerif: string
  fontSans: string
  scaleBase: number
}

export interface ThemeSpacing {
  base: number
  containerMax: string
  sectionPaddingY: string
}

export interface ThemeRadius {
  sm: string
  md: string
  lg: string
  full: string
}

export interface ThemeAnimation {
  durationBase: string
  easeLuxury: string
}

export interface ThemeConfig {
  colors: ThemeColors
  typography: ThemeTypography
  spacing: ThemeSpacing
  radius: ThemeRadius
  animation: ThemeAnimation
}
