// features/studio/types/motion.types.ts

export type EasePreset = 'luxury' | 'spring' | 'bounce' | 'linear' | 'ease-out' | 'custom'
export type AnimationType = 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'scale' | 'rotate' | 'none'

export interface MotionConfig {
  enabled: boolean                  // global kill switch for all animations
  reducedMotion: boolean            // respect prefers-reduced-motion
  defaultDuration: number           // seconds
  defaultDelay: number              // seconds
  defaultEase: EasePreset
  customEase?: string               // custom cubic-bezier string
  scrollTrigger: boolean            // enable viewport-triggered animations
  hoverEnabled: boolean
  staggerDelay: number              // seconds between staggered children
}

export interface ComponentMotionConfig {
  componentId: string
  type: AnimationType
  duration: number
  delay: number
  ease: EasePreset
  customEase?: string
  distance?: number                 // px for slide animations
}
