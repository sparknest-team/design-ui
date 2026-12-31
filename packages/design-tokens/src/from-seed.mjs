import {
  formatOpaqueHex,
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
  const a1 = mode === 'dark' ? 0.42 : 0.08
  const a2 = mode === 'dark' ? 0.32 : 0.05
  return {
    sm: `0 2px 8px -2px rgba(0, 0, 0, ${a1}), 0 1px 3px 0 rgba(0, 0, 0, ${a2})`,
    md: `0 8px 24px -4px rgba(0, 0, 0, ${(a1 * 1.35).toFixed(2)}), 0 3px 8px -2px rgba(0, 0, 0, ${a2})`,
    lg: `0 20px 44px -8px rgba(0, 0, 0, ${(a1 * 1.75).toFixed(2)}), 0 8px 16px -4px rgba(0, 0, 0, ${a2})`,
  }
}

function ensureReadableForeground(colorHex, surfaceHex, mode) {
  const lch = srgbToOklch(parseCssColor(colorHex))
  const surfL = srgbToOklch(parseCssColor(surfaceHex)).l
  if (mode === 'light' && surfL > 0.75 && lch.l > 0.68) {
    return oklchToHex({ l: 0.48, c: Math.min(lch.c * 1.05, 0.22), h: lch.h })
  }
  if (mode === 'dark' && surfL < 0.35 && lch.l < 0.56) {
    return oklchToHex({ l: 0.74, c: Math.min(lch.c, 0.2), h: lch.h })
  }
  return formatOpaqueHex(parseCssColor(colorHex))
}

/**
 * Generates a complete, contrast-safe Cedar (`--c-*`) or Maple (`--mp-*`) StyleVars theme
 * from high-level design seeds (1:1 isomorphic with @cedar-design/ui-* and @maple-design/ui-*).
 */
export function fromSeed(seed = {}, options = {}) {
  const prefix = options.prefix ?? 'c'
  const isMobile = prefix === 'mp'

  const inferredMode = seed.mode ?? (seed.surface && relativeLuminance(seed.surface) < 0.22 ? 'dark' : 'light')
  const isDark = inferredMode === 'dark'

  const pageSurface = formatOpaqueHex(parseCssColor(seed.surface ?? (isDark ? '#17171a' : '#ffffff')))
  const surfLch = srgbToOklch(parseCssColor(pageSurface))

  let primaryInk
  let rawDarkSeedInk
  if (seed.content) {
    const rawInkRgb = parseCssColor(seed.content)
    const rawInkHex = formatOpaqueHex(rawInkRgb)
    const rawInkLch = srgbToOklch(rawInkRgb)
    if (rawInkLch.l < 0.5) {
      rawDarkSeedInk = rawInkHex
    }
    if (isDark && surfLch.l < 0.45 && rawInkLch.l < 0.55) {
      primaryInk = oklchToHex({ l: 0.94, c: Math.min(rawInkLch.c * 0.35, 0.035), h: rawInkLch.h })
    } else if (!isDark && surfLch.l > 0.55 && rawInkLch.l > 0.6) {
      primaryInk = oklchToHex({ l: 0.22, c: Math.min(rawInkLch.c * 0.5, 0.04), h: rawInkLch.h })
    } else {
      primaryInk = rawInkHex
    }
  } else {
    primaryInk = isDark ? '#f2f3f5' : '#1d2129'
  }
  const inkRgb = parseCssColor(primaryInk)

  const defaultSurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.045, 0.32), c: surfLch.c, h: surfLch.h })
    : pageSurface
  const raisedSurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.075, 0.36), c: surfLch.c, h: surfLch.h })
    : pageSurface
  const elevatedSurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.095, 0.39), c: surfLch.c, h: surfLch.h })
    : pageSurface
  const overlaySurface = isDark
    ? oklchToHex({ l: Math.min(surfLch.l + 0.115, 0.42), c: surfLch.c, h: surfLch.h })
    : pageSurface

  const darkContrastInk = isDark ? (rawDarkSeedInk ?? pageSurface) : primaryInk
  const lightContrastInk = '#ffffff'

  const primaryHex = formatOpaqueHex(parseCssColor(seed.primary ?? '#00bebe'))
  const accentHex = formatOpaqueHex(parseCssColor(seed.accent ?? primaryHex))
  const infoHex = formatOpaqueHex(parseCssColor(seed.info ?? '#3491fa'))
  const successHex = formatOpaqueHex(parseCssColor(seed.success ?? '#00b42a'))
  const warningHex = formatOpaqueHex(parseCssColor(seed.warning ?? '#ff7d00'))
  const dangerHex = formatOpaqueHex(parseCssColor(seed.danger ?? '#f53f3f'))

  const vars = {}
  const set = (name, value) => {
    vars[`--${prefix}-${name}`] = value
  }

  set('color-scheme', inferredMode)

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
  })

  set('sys-color-surface-page', pageSurface)
  set('sys-color-surface-default', defaultSurface)
  set('sys-color-surface-raised', raisedSurface)
  set('sys-color-surface-elevated', elevatedSurface)
  set('sys-color-surface-overlay', overlaySurface)

  const fillAlphas = isDark ? [0.05, 0.09, 0.13, 0.18] : [0.04, 0.08, 0.12, 0.16]
  set('sys-color-surface-muted', formatRgba(inkRgb, fillAlphas[0]))
  set('sys-color-surface-disabled', isDark ? formatRgba(inkRgb, fillAlphas[1]) : grayScale[2])
  set('sys-color-fill-subtle', formatRgba(inkRgb, fillAlphas[1]))
  set('sys-color-fill-default', formatRgba(inkRgb, fillAlphas[2]))
  set('sys-color-fill-strong', formatRgba(inkRgb, fillAlphas[3]))

  const textAlphas = isDark ? [0.92, 0.72, 0.52, 0.32] : [1, 0.7, 0.46, 0.28]
  set(
    'sys-color-content-primary',
    isDark && !seed.content ? formatRgba({ r: 1, g: 1, b: 1 }, textAlphas[0]) : primaryInk,
  )
  set('sys-color-content-secondary', formatRgba(inkRgb, textAlphas[1]))
  set('sys-color-content-tertiary', formatRgba(inkRgb, textAlphas[2]))
  set('sys-color-content-decorative', formatRgba(inkRgb, textAlphas[3]))
  set('sys-color-content-disabled', formatRgba(inkRgb, isDark ? 0.3 : 0.28))
  set('sys-color-content-on-dark', lightContrastInk)
  set('sys-color-content-on-bright', darkContrastInk)

  const borderAlphas = isDark ? [0.09, 0.14, 0.22, 0.34] : [0.08, 0.15, 0.24, 0.42]
  set('sys-color-border-subtle', formatRgba(inkRgb, borderAlphas[0]))
  set('sys-color-border-default', formatRgba(inkRgb, borderAlphas[1]))
  set('sys-color-border-emphasis', formatRgba(inkRgb, borderAlphas[2]))
  set('sys-color-border-strong', formatRgba(inkRgb, borderAlphas[3]))

  const activePrimary = vars[`--${prefix}-primary-6`]
  const activeAccent =
    accentHex === primaryHex
      ? activePrimary
      : generateOklchScale(accentHex, { mode: inferredMode, surfaceColor: pageSurface })[5]
  const activeInfo = vars[`--${prefix}-info-6`]
  const activeSuccess = vars[`--${prefix}-success-6`]
  const activeWarning = vars[`--${prefix}-warning-6`]
  const activeDanger = vars[`--${prefix}-danger-6`]

  set('sys-color-action-primary', activePrimary)
  set('sys-color-accent', activeAccent)
  set('sys-color-status-default', isDark ? grayScale[8] : '#000000')
  set('sys-color-status-secondary', isDark ? grayScale[3] : grayScale[6])
  set('sys-color-status-tertiary', isDark ? grayScale[1] : grayScale[5])
  set('sys-color-status-info', activeInfo)
  set('sys-color-status-success', activeSuccess)
  set('sys-color-status-warning', activeWarning)
  set('sys-color-status-danger', activeDanger)

  set('sys-color-content-brand', ensureReadableForeground(activePrimary, defaultSurface, inferredMode))
  set('sys-color-content-accent', ensureReadableForeground(activeAccent, defaultSurface, inferredMode))
  set('sys-color-content-info', ensureReadableForeground(activeInfo, defaultSurface, inferredMode))
  set('sys-color-content-success', ensureReadableForeground(activeSuccess, defaultSurface, inferredMode))
  set('sys-color-content-warning', ensureReadableForeground(activeWarning, defaultSurface, inferredMode))
  set('sys-color-content-danger', ensureReadableForeground(activeDanger, defaultSurface, inferredMode))

  set('sys-color-content-on-default', isDark ? darkContrastInk : lightContrastInk)
  set('sys-color-content-on-secondary', lightContrastInk)
  set('sys-color-content-on-tertiary', isDark ? `var(--${prefix}-sys-color-content-primary)` : lightContrastInk)
  set(
    'sys-color-content-on-action',
    pickReadableOnSolid(activePrimary, { lightInk: lightContrastInk, darkInk: darkContrastInk }),
  )
  set(
    'sys-color-content-on-accent',
    pickReadableOnSolid(activeAccent, { lightInk: lightContrastInk, darkInk: darkContrastInk }),
  )
  set(
    'sys-color-content-on-info',
    pickReadableOnSolid(activeInfo, { lightInk: lightContrastInk, darkInk: darkContrastInk }),
  )
  set(
    'sys-color-content-on-success',
    pickReadableOnSolid(activeSuccess, { lightInk: lightContrastInk, darkInk: darkContrastInk }),
  )
  set(
    'sys-color-content-on-warning',
    pickReadableOnSolid(activeWarning, { lightInk: lightContrastInk, darkInk: darkContrastInk }),
  )
  set(
    'sys-color-content-on-danger',
    pickReadableOnSolid(activeDanger, { lightInk: lightContrastInk, darkInk: darkContrastInk }),
  )

  const accentRgb = parseCssColor(activeAccent)
  set(
    'sys-color-state-hover',
    accentHex !== primaryHex ? formatRgba(accentRgb, isDark ? 0.14 : 0.12) : `var(--${prefix}-sys-color-fill-subtle)`,
  )
  set('sys-color-state-selected', formatRgba(accentRgb, isDark ? 0.22 : 0.14))

  const recipe = seed.recipe ?? {}
  set('sys-recipe-tonal-mix', recipe.tonalMix ?? (isDark ? '18%' : '12%'))
  set('sys-recipe-standard-background-mix', recipe.standardBgMix ?? (isDark ? '14%' : '8%'))
  set('sys-recipe-standard-border-mix', recipe.standardBorderMix ?? (isDark ? '38%' : '30%'))
  if (recipe.hoverOpacity !== undefined) set('sys-state-opacity-hover', String(recipe.hoverOpacity))
  if (recipe.activeOpacity !== undefined) set('sys-state-opacity-active', String(recipe.activeOpacity))
  if (recipe.plainHoverOpacity !== undefined) set('sys-state-plain-opacity-hover', String(recipe.plainHoverOpacity))
  if (recipe.plainActiveOpacity !== undefined) set('sys-state-plain-opacity-active', String(recipe.plainActiveOpacity))

  if (seed.radius) {
    const rad = typeof seed.radius === 'string' ? (RADIUS_PRESETS[seed.radius] ?? RADIUS_PRESETS.md) : seed.radius
    if (rad.sm) set('sys-radius-sm', rad.sm)
    if (rad.md) set('sys-radius-md', rad.md)
    if (rad.lg) set('sys-radius-lg', rad.lg)
    if (rad.pill) set('sys-radius-pill', rad.pill)
    if (seed.radius === 'pill') {
      set('sys-control-border-radius', `var(--${prefix}-sys-radius-pill)`)
    }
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
    const rawBlur = seed.backdropBlur.trim()
    const blurVal = BLUR_PRESETS[rawBlur] ?? (rawBlur.includes('(') ? rawBlur : `blur(${rawBlur})`)
    const hasBlur = !/^(?:none|0(?:px)?|blur\(\s*0(?:px)?\s*\))$/i.test(blurVal.trim())
    set('sys-backdrop-filter-popup', hasBlur ? blurVal : 'none')
    if (hasBlur) {
      set('sys-color-surface-overlay', formatRgba(parseCssColor(overlaySurface), isDark ? 0.76 : 0.82))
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
