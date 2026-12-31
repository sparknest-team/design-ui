// Zero-dependency perceptual OKLCH color math & WCAG/APCA contrast utilities.
// Baseline compatible with Node >= 20 and modern browsers (Chrome 111 / Safari 16.4 / Firefox 121).

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)
const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const linearToSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function parseHueAngle(raw, unit = 'deg') {
  const value = Number.parseFloat(raw)
  let deg = value
  const u = unit.toLowerCase()
  if (u === 'turn') deg = value * 360
  else if (u === 'rad') deg = (value * 180) / Math.PI
  else if (u === 'grad') deg = value * 0.9
  return ((deg % 360) + 360) % 360
}

function hslToSrgb(hDeg, s, l) {
  const h = ((hDeg % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r1 = 0
  let g1 = 0
  let b1 = 0
  if (h < 60) {
    r1 = c
    g1 = x
  } else if (h < 120) {
    r1 = x
    g1 = c
  } else if (h < 180) {
    g1 = c
    b1 = x
  } else if (h < 240) {
    g1 = x
    b1 = c
  } else if (h < 300) {
    r1 = x
    b1 = c
  } else {
    r1 = c
    b1 = x
  }
  return {
    r: clamp(r1 + m, 0, 1),
    g: clamp(g1 + m, 0, 1),
    b: clamp(b1 + m, 0, 1),
  }
}

export function parseCssColor(input) {
  if (typeof input !== 'string') throw new TypeError(`Expected CSS color string, got ${typeof input}`)
  const str = input.trim()
  const parseAlpha = (raw) =>
    raw === undefined
      ? 1
      : raw.endsWith('%')
        ? clamp(Number.parseFloat(raw) / 100, 0, 1)
        : clamp(Number.parseFloat(raw), 0, 1)

  const hexMatch = /^#([0-9a-f]{3,8})$/i.exec(str)
  if (hexMatch) {
    const h = hexMatch[1]
    if (h.length === 3 || h.length === 4) {
      return {
        r: Number.parseInt(h[0] + h[0], 16) / 255,
        g: Number.parseInt(h[1] + h[1], 16) / 255,
        b: Number.parseInt(h[2] + h[2], 16) / 255,
        a: h.length === 4 ? Number.parseInt(h[3] + h[3], 16) / 255 : 1,
      }
    }
    if (h.length === 6 || h.length === 8) {
      return {
        r: Number.parseInt(h.slice(0, 2), 16) / 255,
        g: Number.parseInt(h.slice(2, 4), 16) / 255,
        b: Number.parseInt(h.slice(4, 6), 16) / 255,
        a: h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1,
      }
    }
  }

  const rgbMatch =
    /^rgba?\(\s*([0-9.]+%?)\s*[\s,]\s*([0-9.]+%?)\s*[\s,]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(str)
  if (rgbMatch) {
    const parseChannel = (raw) =>
      raw.endsWith('%') ? clamp(Number.parseFloat(raw) / 100, 0, 1) : clamp(Number.parseFloat(raw) / 255, 0, 1)
    return {
      r: parseChannel(rgbMatch[1]),
      g: parseChannel(rgbMatch[2]),
      b: parseChannel(rgbMatch[3]),
      a: parseAlpha(rgbMatch[4]),
    }
  }

  const hslMatch =
    /^hsla?\(\s*([+-]?[0-9.]+)(deg|rad|grad|turn)?\s*[\s,]\s*([0-9.]+)%\s*[\s,]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(
      str,
    )
  if (hslMatch) {
    const h = parseHueAngle(hslMatch[1], hslMatch[2])
    const s = clamp(Number.parseFloat(hslMatch[3]) / 100, 0, 1)
    const l = clamp(Number.parseFloat(hslMatch[4]) / 100, 0, 1)
    return { ...hslToSrgb(h, s, l), a: parseAlpha(hslMatch[5]) }
  }

  const oklchMatch =
    /^oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([+-]?[0-9.]+)(deg|rad|grad|turn)?(?:\s*\/\s*([0-9.]+%?))?\s*\)$/i.exec(str)
  if (oklchMatch) {
    const lRaw = oklchMatch[1]
    const l = lRaw.endsWith('%') ? Number.parseFloat(lRaw) / 100 : Number.parseFloat(lRaw)
    const c = Number.parseFloat(oklchMatch[2])
    const h = parseHueAngle(oklchMatch[3], oklchMatch[4])
    return { ...oklchToSrgb({ l, c, h }), a: parseAlpha(oklchMatch[5]) }
  }

  throw new Error(
    `Unsupported CSS color format: "${input}". Bare RGB channel tuples are forbidden; pass #hex, rgb(), hsl(), or oklch().`,
  )
}

export function formatHex({ r, g, b, a = 1 }) {
  const toByte = (v) =>
    Math.round(clamp(v, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0')
  const base = `#${toByte(r)}${toByte(g)}${toByte(b)}`
  return a < 0.999 ? `${base}${toByte(a)}` : base
}

export function formatOpaqueHex({ r, g, b }) {
  return formatHex({ r, g, b, a: 1 })
}

export function formatRgba({ r, g, b }, alpha) {
  const R = Math.round(clamp(r, 0, 1) * 255)
  const G = Math.round(clamp(g, 0, 1) * 255)
  const B = Math.round(clamp(b, 0, 1) * 255)
  const A = Number(clamp(alpha, 0, 1).toFixed(3))
  return `rgba(${R}, ${G}, ${B}, ${A})`
}

export function srgbToOklch({ r, g, b }) {
  const lr = srgbToLinear(r)
  const lg = srgbToLinear(g)
  const lb = srgbToLinear(b)

  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const bVal = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_

  const C = Math.hypot(a, bVal)
  let H = (Math.atan2(bVal, a) * 180) / Math.PI
  if (H < 0) H += 360
  return { l: clamp(L, 0, 1), c: C < 1e-5 ? 0 : C, h: C < 1e-5 ? 0 : H }
}

function rawOklchToLinearSrgb({ l, c, h }) {
  const rad = (h * Math.PI) / 180
  const a = c * Math.cos(rad)
  const b = c * Math.sin(rad)

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = l - 0.0894841775 * a - 1.291485548 * b

  const l3 = l_ * l_ * l_
  const m3 = m_ * m_ * m_
  const s3 = s_ * s_ * s_

  return {
    lr: 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    lg: -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    lb: -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  }
}

const inGamut = ({ lr, lg, lb }) =>
  lr >= -0.0001 && lr <= 1.0001 && lg >= -0.0001 && lg <= 1.0001 && lb >= -0.0001 && lb <= 1.0001

export function oklchToSrgb({ l, c, h }) {
  const L = clamp(l, 0, 1)
  if (L <= 0.0001) return { r: 0, g: 0, b: 0 }
  if (L >= 0.9999) return { r: 1, g: 1, b: 1 }

  let lin = rawOklchToLinearSrgb({ l: L, c, h })
  if (!inGamut(lin)) {
    let low = 0
    let high = c
    for (let i = 0; i < 18; i++) {
      const mid = (low + high) * 0.5
      const probe = rawOklchToLinearSrgb({ l: L, c: mid, h })
      if (inGamut(probe)) {
        low = mid
        lin = probe
      } else {
        high = mid
      }
    }
  }
  return {
    r: clamp(linearToSrgb(clamp(lin.lr, 0, 1)), 0, 1),
    g: clamp(linearToSrgb(clamp(lin.lg, 0, 1)), 0, 1),
    b: clamp(linearToSrgb(clamp(lin.lb, 0, 1)), 0, 1),
  }
}

export function oklchToHex(lch) {
  return formatOpaqueHex(oklchToSrgb(lch))
}

export function relativeLuminance(color) {
  const rgb = typeof color === 'string' ? parseCssColor(color) : color
  return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b)
}

export function wcagContrast(foreground, background) {
  const l1 = relativeLuminance(foreground)
  const l2 = relativeLuminance(background)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function pickReadableOnSolid(solidColor, { lightInk = '#ffffff', darkInk = '#17224b' } = {}) {
  const rgb = parseCssColor(solidColor)
  const { l, c } = srgbToOklch(rgb)
  const effectiveL = l - c * 0.22
  if (l >= 0.82 || effectiveL >= 0.75) {
    return darkInk
  }
  return lightInk
}

export function generateOklchScale(seedColor, { mode = 'light', surfaceColor } = {}) {
  const seedRgb = parseCssColor(seedColor)
  const seedHex = formatOpaqueHex(seedRgb)
  const seedLch = srgbToOklch(seedRgb)

  if (mode === 'light') {
    const hiL = clamp(Math.max(0.972, seedLch.l + (0.994 - seedLch.l) * 0.88), seedLch.l, 1)
    const lightTargets = [
      { l: seedLch.l + (hiL - seedLch.l) * 0.94, cScale: 0.16 },
      { l: seedLch.l + (hiL - seedLch.l) * 0.8, cScale: 0.32 },
      { l: seedLch.l + (hiL - seedLch.l) * 0.63, cScale: 0.52 },
      { l: seedLch.l + (hiL - seedLch.l) * 0.43, cScale: 0.72 },
      { l: seedLch.l + (hiL - seedLch.l) * 0.22, cScale: 0.88 },
      null,
      { l: clamp(seedLch.l * 0.88, 0, seedLch.l), cScale: 0.96 },
      { l: clamp(seedLch.l * 0.75, 0, seedLch.l), cScale: 0.9 },
      { l: clamp(seedLch.l * 0.61, 0, seedLch.l), cScale: 0.8 },
      { l: clamp(seedLch.l * 0.47, 0, seedLch.l), cScale: 0.68 },
    ]
    return lightTargets.map((step) =>
      step === null ? seedHex : oklchToHex({ l: step.l, c: seedLch.c * step.cScale, h: seedLch.h }),
    )
  }

  const baseL = clamp(surfaceColor ? srgbToOklch(parseCssColor(surfaceColor)).l : 0.19, 0.08, 0.45)
  const anchorL = clamp(Math.max(seedLch.l, 0.64), 0.64, 1)
  const preserveDarkSeed = seedLch.l >= 0.64
  const darkTargets = [
    { l: clamp(baseL + (anchorL - baseL) * 0.14, baseL, anchorL), cScale: 0.34 },
    { l: clamp(baseL + (anchorL - baseL) * 0.26, baseL, anchorL), cScale: 0.48 },
    { l: clamp(baseL + (anchorL - baseL) * 0.4, baseL, anchorL), cScale: 0.64 },
    { l: clamp(baseL + (anchorL - baseL) * 0.56, baseL, anchorL), cScale: 0.8 },
    { l: clamp(baseL + (anchorL - baseL) * 0.76, baseL, anchorL), cScale: 0.92 },
    preserveDarkSeed ? null : { l: anchorL, cScale: 1 },
    { l: clamp(anchorL + (Math.max(anchorL, 0.97) - anchorL) * 0.24, anchorL, 1), cScale: 0.84 },
    { l: clamp(anchorL + (Math.max(anchorL, 0.975) - anchorL) * 0.48, anchorL, 1), cScale: 0.64 },
    { l: clamp(anchorL + (Math.max(anchorL, 0.985) - anchorL) * 0.72, anchorL, 1), cScale: 0.4 },
    { l: clamp(anchorL + (Math.max(anchorL, 0.992) - anchorL) * 0.9, anchorL, 1), cScale: 0.2 },
  ]
  return darkTargets.map((step) =>
    step === null ? seedHex : oklchToHex({ l: step.l, c: seedLch.c * step.cScale, h: seedLch.h }),
  )
}

export function generateNeutralScale({ surfaceColor = '#ffffff', contentColor = '#1d2129', mode = 'light' } = {}) {
  const surfLch = srgbToOklch(parseCssColor(surfaceColor))
  const inkLch = srgbToOklch(parseCssColor(contentColor))
  const tintHue = surfLch.c > 0.004 ? surfLch.h : inkLch.h
  const tintChroma = Math.min(Math.max(surfLch.c, inkLch.c * 0.25), 0.025)

  const lightnessSteps =
    mode === 'light'
      ? [0.978, 0.961, 0.929, 0.858, 0.765, 0.635, 0.485, 0.375, 0.285, clamp(inkLch.l, 0.14, 0.3)]
      : [0.205, 0.255, 0.32, 0.395, 0.485, 0.595, 0.715, 0.825, 0.905, 0.965]

  return lightnessSteps.map((l, idx) =>
    oklchToHex({
      l,
      c: tintChroma * (idx === 0 || idx === 9 ? 0.5 : 1),
      h: tintHue,
    }),
  )
}
