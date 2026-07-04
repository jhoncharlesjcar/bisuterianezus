// features/studio/index.ts
// Public exports from the Studio feature module

// Types
export type { StudioConfig, StudioModule, ViewportSize, StudioVersion, StudioThemePreset, HistoryEntry } from './types/studio.types'
export type { ThemeConfig } from './types/theme.types'
export type { HeroConfig, HeroSlide } from './types/hero.types'
export type { HeaderConfig } from './types/header.types'
export type { SectionsConfig, SectionConfig, SectionId } from './types/section.types'
export type { MotionConfig } from './types/motion.types'
export type { SeoConfig } from './types/seo.types'
export type { MediaAsset } from './types/media.types'

// Store
export { useStudioStore } from './store/studio-store'

// Lib
export { DEFAULT_STUDIO_CONFIG }  from './lib/config-defaults'
export { generateCSSVariables }   from './lib/css-variables'
export { hasStudioPermission, getAllowedModules } from './lib/studio-permissions'

// Actions (server)
export { getPublishedConfig, publishConfig } from './actions/config.actions'
export { saveDraft, getDrafts, autoSaveVersion } from './actions/draft.actions'
export { listVersions, rollbackToVersion, labelVersion } from './actions/version.actions'
