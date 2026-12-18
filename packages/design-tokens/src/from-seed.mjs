import {
  formatHex,
  formatRgba,
  generateNeutralScale,
  generateOklchScale,
  oklchToHex,
  parseCssColor,
  pickReadableOnSolid,
  relativeLuminance,
  srgbToOklch,
} from './oklch.mjs'

const RADIUS_PRESETS = {
  none: { sm: '0px', md: '0px', lg: '0px', pill: '0px' },
  sharp: { sm: '0px', md: '2px', lg: '4px', pill: '999px' },
  sm: { sm: '2px', md: '4px', lg: '6px', pill: '999px' },
  md: { sm: '4px', md: '8px', lg: '12px', pill: '999px' },
  lg: { sm: '8px', md: '14px', lg: '20px', pill: '999px' },
  xl: { sm: '12px', md: '20px', lg: '28px', pill: '999px' },
  pill: { sm: '12px', md: '24px', lg: '32px', pill: '999px' },
}

const BLUR_PRESETS = {
  none: 'none',
  sm: 'blur(8px)',
  md: 'blur(14px)',
  lg: 'blur(24px)',
}

const DESKTOP_DENSITY = {
  compact: { xs: '24px', sm: '28px', md: '32px', lg: '36px', xl: '40px' },
  default: { xs: '28px', sm: '32px', md: '36px', lg: '40px', xl: '44px' },
  comfortable: { xs: '32px', sm: '36px', md: '40px', lg: '44px', xl: '50px' },
}

const MOBILE_DENSITY = {
  compact: { xs: '38px', sm: '42px', md: '46px', lg: '50px', xl: '54px' },
  default: { xs: '44px', sm: '48px', md: '52px', lg: '56px', xl: '60px' },
  comfortable: { xs: '48px', sm: '52px', md: '56px', lg: '60px', xl: '66px' },
}

function buildShadows(shadowPreset, mode, inkHex) {
  if (!shadowPreset) return null
  if (typeof shadowPreset === 'object') return shadowPreset
  if (shadowPreset === 'none' || shadowPreset === 'flat') {
    return { sm: 'none', md: 'none', lg: 'none' }
  }
  if (shadowPreset === 'brutal') {
    const stroke = mode === 'dark' ? 'rgba(0, 0, 0, 0.85)' : inkHex
    return {
      sm: `2px 2px 0px ${stroke}`,
      md: `4px 4px 0px ${stroke}`,
      lg: `6px 6px 0px ${stroke}`,
    }
  }
  if (shadowPreset === 'crisp') {
    const alpha = mode === 'dark' ? 0.36 : 0.1
    return {
      sm: `0 1px 2px 0 rgba(0, 0, 0, ${alpha})`,
      md: `0 4px 10px -2px rgba(0, 0, 0, ${(alpha * 1.3).toFixed(2)}), 0 1px 3px 0 rgba(0, 0, 0, ${alpha})`,
      lg: `0 12px 24px -4px rgba(0, 0, 0, ${(alpha * 1.6).toFixed(2)}), 0 4px 8px -2px rgba(0, 0, 0, ${alpha})`,
    }
  }
  // 'soft'
  const a1 = mode === 'dark' ? 0.42 : 0.08
  const a2 = mode === 'dark' ? 0.32 : 0.05
  return {
    sm: `0 2px 8px -2px rgba(0, 0, 0, ${a1}), 0 1px 3px 0 rgba(0, 0, 0, ${a2})`,
    md: `0 8px 24px -4px rgba(0, 0, 0, ${(a1 * 1.35).toFixed(2)}), 0 3px 8px -2px rgba(0, 0, 0, ${a2})`,
    lg: `0 20px 44px -8px rgba(0, 0, 0, ${(a1 * 1.75).toFixed(2)}), 0 8px 16px -4px rgba(0, 0, 0, ${a2})`,
  }
}

// Ensures a status text/icon color has >= 4.2:1 readability on light or dark surfaces
function ensureReadableForeground(colorHex, surfaceHex, mode) {
  const lch = srgbToOklch(parseCssColor(colorHex))
  const surfL = srgbToOklch(parseCssColor(surfaceHex)).l
  if (mode === 'light' && surfL > 0.75 && lch.l > 0.68) {
    return oklchToHex({ l: 0.48, c: Math.min(lch.c * 1.05, 0.22), h: lch.h })
  }
  if (mode === 'dark' && surfL < 0.35 && lch.l < 0.56) {
    return oklchToHex({ l: 0.74, c: Math.min(lch.c, 0.2), h: lch.h })
  }
  return formatHex(parseCssColor(colorHex))
}

/**
 * Generates a complete, contrast-safe Cedar (`--c-*`) or Maple (`--mp-*`) StyleVars theme
 * from 1 to 12 high-level design seeds (ideal for AI / screenshot-to-skin & brand presets).
 */
export function fromSeed(seed = {}, options = {}) {
  const prefix = options.prefix ?? 'c'
  const isMobile = prefix === 'mp'

  // 1. Infer or use explicit mode
  const inferredMode =
    seed.mode ??
    (seed.surface && relativeLuminance(seed.surface) < 0.22 ? 'dark' : 'light')
  const isDark = inferredMode === 'dark'

  // 2. Base surfaces & inks
  const pageSurface = formatHex(parseCssColor(seed.surface ?? (isDark ? '#17171a' : '#ffffff')))
  const primaryInk = formatHex(
    parseCssColor(seed.content ?? (isDark ? '#f2f3f5' : '#1d2129')),
  )
  const inkRgb = parseCssColor(primaryInk)
  const surfLch = srgbToOklch(parseCssColor(pageSurface))

  const defaultSurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.045, 0.32), c: surfLch.c, h: surfLch.h })
    : pageSurface
  const raisedSurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.075, 0.36), c: surfLch.c, h: surfLch.h })
    : pageSurface
  const overlaySurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.115, 0.42), c: surfLch.c, h: surfLch.h })
    : pageSurface

  const darkContrastInk = isDark ? pageSurface : primaryInk
  const lightContrastInk = '#ffffff'

  // 3. Primary, Accent, and Semantic Status colors
  const primaryHex = formatHex(parseCssColor(seed.primary ?? '#00bebe'))
  const accentHex = formatHex(parseCssColor(seed.accent ?? primaryHex))
  const infoHex = formatHex(parseCssColor(seed.info ?? '#3491fa'))
  const successHex = formatHex(parseCssColor(seed.success ?? '#00b42a'))
  const warningHex = formatHex(parseCssColor(seed.warning ?? '#ff7d00'))
  const dangerHex = formatHex(parseCssColor(seed.danger ?? '#f53f3f'))

  const vars = {}
  const set = (name, value) => {
    vars[`--${prefix}-${name}`] = value
  }

  set('color-scheme', inferredMode)

  // 4. Generate 10-step standard CSS <color> scales (zero bare 'R, G, B' tuples!)
  const palettes = {
    brand: primaryHex,
    primary: primaryHex,
    blue: infoHex,
    info: infoHex,
    success: successHex,
    warning: warningHex,
    danger: dangerHex,
  }
  for (const [paletteName, hex] of Object.entries(palettes)) {
    const scale = generateOklchScale(hex, { mode: inferredMode, surfaceColor: pageSurface })
    scale.forEach((stepHex, idx) => {
      set(`${paletteName}-${idx + 1}`, stepHex)
    })
  }

  const grayScale = generateNeutralScale({
    surfaceColor: pageSurface,
    contentColor: primaryInk,
    mode: inferredMode,
  })
  grayScale.forEach((stepHex, idx) => {
    set(`gray-${idx + 1}`, stepHex)
    set(`color-neutral-${idx + 1}`, stepHex)
  })

  // 5. Surfaces, Content, Fills & Borders
  set('color-body', pageSurface)
  set('color-bg-1', pageSurface)
  set('color-bg-2', defaultSurface)
  set('color-bg-3', raisedSurface)
  set('color-bg-4', overlaySurface)
  set('color-bg-5', overlaySurface)
  set('sys-color-surface-page', pageSurface)
  set('sys-color-surface-default', defaultSurface)
  set('sys-color-surface-raised', raisedSurface)
  set('sys-color-surface-overlay', overlaySurface)

  const fillAlphas = isDark ? [0.05, 0.09, 0.13, 0.18] : [0.04, 0.08, 0.12, 0.16]
  fillAlphas.forEach((alpha, idx) => {
    set(`color-fill-${idx + 1}`, formatRgba(inkRgb, alpha))
  })
  set('sys-color-surface-muted', `var(--${prefix}-color-fill-1)`)

  const textAlphas = isDark ? [0.92, 0.72, 0.52, 0.32] : [1, 0.7, 0.46, 0.28]
  set('color-text-1', isDark ? formatRgba({ r: 1, g: 1, b: 1 }, textAlphas[0]) : primaryInk)
  set('color-text-2', formatRgba(isDark ? { r: 1, g: 1, b: 1 } : inkRgb, textAlphas[1]))
  set('color-text-3', formatRgba(isDark ? { r: 1, g: 1, b: 1 } : inkRgb, textAlphas[2]))
  set('color-text-4', formatRgba(isDark ? { r: 1, g: 1, b: 1 } : inkRgb, textAlphas[3]))
  set('color-text-disabled', formatRgba(isDark ? { r: 1, g: 1, b: 1 } : inkRgb, isDark ? 0.3 : 0.28))
  set('color-text', `var(--${prefix}-color-text-1)`)

  set('sys-color-content-primary', `var(--${prefix}-color-text-1)`)
  set('sys-color-content-secondary', `var(--${prefix}-color-text-2)`)
  set('sys-color-content-tertiary', `var(--${prefix}-color-text-3)`)
  set('sys-color-content-decorative', `var(--${prefix}-color-text-4)`)
  set('sys-color-content-disabled', `var(--${prefix}-color-text-disabled)`)
  set('sys-color-content-on-dark', lightContrastInk)
  set('sys-color-content-on-bright', darkContrastInk)

  const borderAlphas = isDark ? [0.09, 0.14, 0.24, 0.38] : [0.08, 0.15, 0.28, 0.48]
  borderAlphas.forEach((alpha, idx) => {
    set(`color-border-${idx + 1}`, formatRgba(isDark ? { r: 1, g: 1, b: 1 } : inkRgb, alpha))
  })
  set('sys-color-border-subtle', `var(--${prefix}-color-border-1)`)
  set('sys-color-border-default', `var(--${prefix}-color-border-2)`)
  set('sys-color-border-strong', `var(--${prefix}-color-border-4)`)

  // 6. Action, Accent & Auto-Contrast Paired On-Solid Roles
  const activePrimary = vars[`--${prefix}-primary-6`]
  const activeAccent =
    accentHex === primaryHex
      ? activePrimary
      : generateOklchScale(accentHex, { mode: inferredMode, surfaceColor: pageSurface })[5]
  const activeInfo = vars[`--${prefix}-info-6`]
  const activeSuccess = vars[`--${prefix}-success-6`]
  const activeWarning = vars[`--${prefix}-warning-6`]
  const activeDanger = vars[`--${prefix}-danger-6`]

  set('color-primary', activePrimary)
  set('color-info', activeInfo)
  set('color-success', activeSuccess)
  set('color-warning', activeWarning)
  set('color-danger', activeDanger)

  set('sys-color-action-primary', activePrimary)
  set('sys-color-accent', activeAccent)
  set('sys-color-status-info', activeInfo)
  set('sys-color-status-success', activeSuccess)
  set('sys-color-status-warning', activeWarning)
  set('sys-color-status-danger', activeDanger)

  // Readable foregrounds on regular surfaces
  set('sys-color-content-brand', ensureReadableForeground(activePrimary, defaultSurface, inferredMode))
  set('sys-color-content-accent', ensureReadableForeground(activeAccent, defaultSurface, inferredMode))
  set('sys-color-content-info', ensureReadableForeground(activeInfo, defaultSurface, inferredMode))
  set('sys-color-content-success', ensureReadableForeground(activeSuccess, defaultSurface, inferredMode))
  set('sys-color-content-warning', ensureReadableForeground(activeWarning, defaultSurface, inferredMode))
  set('sys-color-content-danger', ensureReadableForeground(activeDanger, defaultSurface, inferredMode))

  // Paired foregrounds ON solid fills (solves bright lime #EAFF68 / amber contrast automatically!)
  set('sys-color-content-on-action', pickReadableOnSolid(activePrimary, { lightInk: lightContrastInk, darkInk: darkContrastInk }))
  set('sys-color-content-on-accent', pickReadableOnSolid(activeAccent, { lightInk: lightContrastInk, darkInk: darkContrastInk }))
  set('sys-color-content-on-info', pickReadableOnSolid(activeInfo, { lightInk: lightContrastInk, darkInk: darkContrastInk }))
  set('sys-color-content-on-success', pickReadableOnSolid(activeSuccess, { lightInk: lightContrastInk, darkInk: darkContrastInk }))
  set('sys-color-content-on-warning', pickReadableOnSolid(activeWarning, { lightInk: lightContrastInk, darkInk: darkContrastInk }))
  set('sys-color-content-on-danger', pickReadableOnSolid(activeDanger, { lightInk: lightContrastInk, darkInk: darkContrastInk }))

  // Interactive hover & selected state roles (anchored to accent!)
  const accentRgb = parseCssColor(activeAccent)
  set(
    'sys-color-state-hover',
    accentHex !== primaryHex ? formatRgba(accentRgb, isDark ? 0.14 : 0.12) : `var(--${prefix}-color-fill-2)`,
  )
  set('sys-color-state-selected', formatRgba(accentRgb, isDark ? 0.22 : 0.14))
  set('color-primary-light-1', `var(--${prefix}-sys-color-state-selected)`)

  // 7. Recipe Knobs (preserving Button / Alert / Tag 8-Status x 5-Variant DNA)
  const recipe = seed.recipe ?? {}
  const tonalMix = recipe.tonalMix ?? (isDark ? '18%' : '12%')
  const standardBgMix = recipe.standardBgMix ?? (isDark ? '14%' : '8%')
  const standardBorderMix = recipe.standardBorderMix ?? (isDark ? '38%' : '30%')
  set('sys-recipe-tonal-mix', tonalMix)
  set('sys-recipe-standard-bg-mix', standardBgMix)
  set('sys-recipe-standard-border-mix', standardBorderMix)
  if (recipe.hoverOpacity !== undefined) set('sys-state-opacity-hover', String(recipe.hoverOpacity))
  if (recipe.activeOpacity !== undefined) set('sys-state-opacity-active', String(recipe.activeOpacity))
  if (recipe.plainHoverOpacity !== undefined) set('sys-state-plain-opacity-hover', String(recipe.plainHoverOpacity))
  if (recipe.plainActiveOpacity !== undefined) set('sys-state-plain-opacity-active', String(recipe.plainActiveOpacity))

  // 8. Geometry, Border Width, Shadow, Backdrop Blur, Focus Ring, Density & Typography
  if (seed.radius) {
    const rad = typeof seed.radius === 'string' ? (RADIUS_PRESETS[seed.radius] ?? RADIUS_PRESETS.md) : seed.radius
    if (rad.sm) set('sys-radius-sm', rad.sm)
    if (rad.md) set('sys-radius-md', rad.md)
    if (rad.lg) set('sys-radius-lg', rad.lg)
    if (rad.pill) set('sys-radius-pill', rad.pill)
  }

  if (seed.borderWidth) {
    set('sys-border-width', seed.borderWidth)
  }

  const shadows = buildShadows(seed.shadow, inferredMode, primaryInk)
  if (shadows) {
    if (shadows.sm) set('sys-shadow-sm', shadows.sm)
    if (shadows.md) set('sys-shadow-md', shadows.md)
    if (shadows.lg) set('sys-shadow-lg', shadows.lg)
  }

  if (seed.backdropBlur) {
    const blurVal = BLUR_PRESETS[seed.backdropBlur] ?? (seed.backdropBlur.includes('(') ? seed.backdropBlur : `blur(${seed.backdropBlur})`)
    set('sys-backdrop-filter-popup', blurVal)
    if (blurVal !== 'none') {
      // Slightly translucent overlay surface so backdrop blur actually shines through
      const ovRgb = parseCssColor(overlaySurface)
      set('sys-color-surface-overlay', formatRgba(ovRgb, isDark ? 0.76 : 0.82))
      set('sys-color-surface-raised', formatRgba(parseCssColor(raisedSurface), isDark ? 0.8 : 0.86))
    }
  }

  if (seed.density) {
    const map = isMobile ? MOBILE_DENSITY : DESKTOP_DENSITY
    const heights = typeof seed.density === 'string' ? map[seed.density] : seed.density
    if (heights) {
      for (const sz of ['xs', 'sm', 'md', 'lg', 'xl']) {
        if (heights[sz]) set(`sys-control-height-${sz}`, heights[sz])
      }
    }
  }

  if (seed.fontFamily) {
    set('sys-font-family', seed.fontFamily)
  }

  set('sys-focus-ring-color', `color-mix(in srgb, var(--${prefix}-sys-color-accent) 45%, transparent)`)

  return vars
}
