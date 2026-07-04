// features/studio/lib/css-variables.ts
// Converts a ThemeConfig into a string of CSS Custom Properties

import type { StudioConfig } from '../types/studio.types'

/**
 * Generates a CSS string with all Studio design tokens as CSS variables.
 * Injected into <head> via app/layout.tsx so the entire storefront reads them.
 */
export function generateCSSVariables(config: StudioConfig): string {
  const { theme, header } = config
  const { colors, typography, spacing, radius, animation } = theme

  return `
    :root {
      /* ── Colors ─────────────────────────── */
      --studio-color-primary:    ${colors.primary};
      --studio-color-secondary:  ${colors.secondary};
      --studio-color-accent:     ${colors.accent};
      --studio-color-background: ${colors.background};
      --studio-color-foreground: ${colors.foreground};
      --studio-color-muted:      ${colors.muted};
      --studio-color-border:     ${colors.border};

      /* ── Typography ─────────────────────── */
      --studio-font-serif:  '${typography.fontSerif}', Georgia, serif;
      --studio-font-sans:   '${typography.fontSans}', system-ui, sans-serif;
      --studio-font-scale:  ${typography.scaleBase}px;

      /* ── Spacing ─────────────────────────── */
      --studio-spacing-base:      ${spacing.base}px;
      --studio-container-max:     ${spacing.containerMax};
      --studio-section-padding-y: ${spacing.sectionPaddingY};

      /* ── Border Radius ───────────────────── */
      --studio-radius-sm:   ${radius.sm};
      --studio-radius-md:   ${radius.md};
      --studio-radius-lg:   ${radius.lg};
      --studio-radius-full: ${radius.full};

      /* ── Animation ───────────────────────── */
      --studio-duration:    ${animation.durationBase};
      --studio-ease-luxury: ${animation.easeLuxury};

      /* ── Header ──────────────────────────── */
      --studio-header-height: ${header?.height || '72px'};
      --studio-header-blur:   ${header?.blurAmount || '12px'};
    }
  `.trim()
}

/**
 * Merges Studio CSS variables into the existing Tailwind CSS variable system.
 * Returns a <style> tag string for SSR injection.
 */
export function buildStyleTag(config: StudioConfig): string {
  return `<style id="nezus-studio-tokens">${generateCSSVariables(config)}</style>`
}
