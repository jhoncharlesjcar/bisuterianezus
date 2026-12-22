// features/studio/lib/css-variables.ts
// Converts a ThemeConfig into a string of CSS Custom Properties

import type { StudioConfig } from '../types/studio.types'
import { DEFAULT_STUDIO_CONFIG } from './config-defaults'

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

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const EASING = /^(?:linear|ease|ease-in|ease-out|ease-in-out|cubic-bezier\(\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*\))$/i

/** Only well-formed hex colors reach the page; anything else falls back to the default. */
function safeColor(value: string | undefined, fallback: string): string {
  return value && HEX_COLOR.test(value.trim()) ? value.trim() : fallback
}

/** Easing curves need parentheses, which sanitizeCSSValue strips: validate the whole value instead. */
function safeEasing(value: string | undefined): string {
  return value && EASING.test(value.trim()) ? value.trim() : 'cubic-bezier(0.16, 1, 0.3, 1)'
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
      --studio-color-primary:    ${safeColor(colors.primary, DEFAULT_STUDIO_CONFIG.theme.colors.primary)};
      --studio-color-secondary:  ${safeColor(colors.secondary, DEFAULT_STUDIO_CONFIG.theme.colors.secondary)};
      --studio-color-accent:     ${safeColor(colors.accent, DEFAULT_STUDIO_CONFIG.theme.colors.accent)};
      --studio-color-background: ${safeColor(colors.background, DEFAULT_STUDIO_CONFIG.theme.colors.background)};
      --studio-color-foreground: ${safeColor(colors.foreground, DEFAULT_STUDIO_CONFIG.theme.colors.foreground)};
      --studio-color-muted:      ${safeColor(colors.muted, DEFAULT_STUDIO_CONFIG.theme.colors.muted)};
      --studio-color-border:     ${safeColor(colors.border, DEFAULT_STUDIO_CONFIG.theme.colors.border)};

      /* Typography */
      --studio-font-serif:  '${sanitizeCSSValue(typography.fontSerif)}', Georgia, serif;
      --studio-font-sans:   ${typography.fontSans === 'Euclid Circular A' ? 'var(--font-euclid)' : `'${sanitizeCSSValue(typography.fontSans)}'`}, system-ui, sans-serif;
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
      --studio-ease-luxury: ${safeEasing(animation.easeLuxury)};

      /* Header */
      --studio-header-height: ${sanitizeCSSValue(header?.height || '72px')};
      --studio-header-blur:   ${sanitizeCSSValue(header?.blurAmount || '12px')};
    }

    /* Applied to the storefront: the accent drives highlights, focus rings and shadcn
       accent surfaces. html:root outranks globals.css whatever the stylesheet order.
       The rest of the storefront palette is fixed by design. */
    html:root {
      --accent: ${safeColor(colors.accent, '#C9A84C')};
      --ring:   ${safeColor(colors.accent, '#C9A84C')};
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
