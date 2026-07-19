// features/studio/lib/css-variables.ts
// Converts a ThemeConfig into a string of CSS Custom Properties

import type { StudioConfig } from '../types/studio.types'

/**
 * Sanitizes a CSS value to prevent CSS injection from Studio-managed content.
 * Strips characters that could break out of a CSS property value context.
 */
function sanitizeCSSValue(value: string | number | undefined): string {
  if (value === undefined || value === null) return ''
  const str = String(value)
  // Strip characters that could break out of a CSS value context or inject rules
  return str.replace(/[<>"'`;{}()\\]/g, '')
}

/**
 * Generates a CSS string with all Studio design tokens as CSS variables.
 * Injected into <head> via app/layout.tsx so the entire storefront reads them.
 */
export function generateCSSVariables(config: StudioConfig): string {
  const { theme, header } = config
  const { colors, typography, spacing, radius, animation } = theme

  return `
    :root {
      /* Colors */
      --studio-color-primary:    ${sanitizeCSSValue(colors.primary)};
      --studio-color-secondary:  ${sanitizeCSSValue(colors.secondary)};
      --studio-color-accent:     ${sanitizeCSSValue(colors.accent)};
      --studio-color-background: ${sanitizeCSSValue(colors.background)};
      --studio-color-foreground: ${sanitizeCSSValue(colors.foreground)};
      --studio-color-muted:      ${sanitizeCSSValue(colors.muted)};
      --studio-color-border:     ${sanitizeCSSValue(colors.border)};

      /* Typography */
      --studio-font-serif:  '${sanitizeCSSValue(typography.fontSerif)}', Georgia, serif;
      --studio-font-sans:   '${sanitizeCSSValue(typography.fontSans)}', system-ui, sans-serif;
      --studio-font-scale:  ${sanitizeCSSValue(typography.scaleBase)}px;

      /* Spacing */
      --studio-spacing-base:      ${sanitizeCSSValue(spacing.base)}px;
      --studio-container-max:     ${sanitizeCSSValue(spacing.containerMax)};
      --studio-section-padding-y: ${sanitizeCSSValue(spacing.sectionPaddingY)};

      /* Border Radius */
      --studio-radius-sm:   ${sanitizeCSSValue(radius.sm)};
      --studio-radius-md:   ${sanitizeCSSValue(radius.md)};
      --studio-radius-lg:   ${sanitizeCSSValue(radius.lg)};
      --studio-radius-full: ${sanitizeCSSValue(radius.full)};

      /* Animation */
      --studio-duration:    ${sanitizeCSSValue(animation.durationBase)};
      --studio-ease-luxury: ${sanitizeCSSValue(animation.easeLuxury)};

      /* Header */
      --studio-header-height: ${sanitizeCSSValue(header?.height || '72px')};
      --studio-header-blur:   ${sanitizeCSSValue(header?.blurAmount || '12px')};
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
