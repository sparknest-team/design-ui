import assert from 'node:assert/strict'
import archetypesSpec from '../schema/anatomy-archetypes.json' with { type: 'json' }

const DTCG_TYPES = new Set([
  'color',
  'dimension',
  'fontFamily',
  'fontWeight',
  'duration',
  'cubicBezier',
  'number',
  'shadow',
  'strokeStyle',
  'transition',
  'border',
  'typography',
  'other',
])

// Strict detection of legacy bare RGB tuples like "232, 255, 251" or "0, 190, 190"
const BARE_RGB_TUPLE_RE = /^\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*$/

export function isBareRgbTuple(value) {
  return typeof value === 'string' && BARE_RGB_TUPLE_RE.test(value)
}

/**
 * Validates a DTCG 2025.10 token tree:
 * 1. Every leaf token has `$value` and inherited or explicit `$type` in DTCG_TYPES.
 * 2. Zero bare `'R, G, B'` channel tuples anywhere in `$value` or platform/theme extensions.
 * 3. Token names match strict kebab-case `[a-z0-9-]+`.
 * 4. All `{group.token}` DTCG references resolve without cycles.
 */
export function validateDtcgTree(tree) {
  const errors = []
  const flat = new Map()

  function walk(node, pathParts, inheritedType) {
    if (!node || typeof node !== 'object') return
    const currentType = node.$type ?? inheritedType

    if ('$value' in node) {
      const tokenPath = pathParts.join('.')
      if (!currentType || !DTCG_TYPES.has(currentType)) {
        errors.push(`${tokenPath}: missing or invalid $type "${currentType}"`)
      }
      for (const seg of pathParts) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(seg)) {
          errors.push(`${tokenPath}: segment "${seg}" must be lowercase kebab-case`)
        }
      }
      if (pathParts[0] === 'ref') {
        const refName = pathParts.slice(1).join('-')
        if (/^color-(bg|text|fill|border|body|disabled|primary|info|success|warning|danger)(-|$)/.test(refName)) {
          errors.push(`${tokenPath}: legacy pseudo-semantic ref "${refName}" is removed; use sys.color-* semantic tokens`)
        }
      }
      if (pathParts[0] === 'sys') {
        const sysName = pathParts.slice(1).join('-')
        if (/(^|-)(bg|fg|bdr|br|rad|fz|fs|lh|fw|pad|mar|px|py|btn|desc)(-|$)/.test(sysName)) {
          errors.push(`${tokenPath}: abbreviated segment in "${sysName}" is forbidden; use full CSS property words`)
        }
        if (/(^|-)background(?!-(?:color|image|size|position|repeat|clip|mix|opacity|gradient)\b)(?=-|$)/.test(sysName)) {
          errors.push(`${tokenPath}: bare "background" in "${sysName}" is forbidden; use "background-color"`)
        }
        if (/^[a-z0-9-]+-radius$/.test(sysName) && !/^radius-/.test(sysName) && !/-border-radius$/.test(sysName)) {
          errors.push(`${tokenPath}: bare "radius" in "${sysName}" is forbidden; use "border-radius"`)
        }
      }
      if (pathParts[0] === 'comp' || pathParts[0] === 'internal') {
        const namePart = pathParts.slice(2).join('-')
        if (/(^|-)(bg|fg|bdr|br|rad|fz|fs|lh|fw|pad|mar|px|py|btn|desc)(-|$)/.test(namePart)) {
          errors.push(`${tokenPath}: abbreviated segment in "${namePart}" is forbidden; use full CSS property words`)
        }
        if (/(^|-)(padding|margin)-(x|y)(-|$)/.test(namePart)) {
          errors.push(`${tokenPath}: use padding/margin-horizontal or vertical instead of -x / -y`)
        }
        if (/(^|-)color-(bg|text|border|icon|fill|background|foreground|title)(-|$)/.test(namePart)) {
          errors.push(`${tokenPath}: property-prefix naming in "${namePart}" is forbidden; place property word as suffix`)
        }
        if (/(^|-)color-.*-(background-color|text-color|border-color)$/.test(namePart)) {
          errors.push(`${tokenPath}: redundant "color-" prefix in "${namePart}" is forbidden`)
        }
        if (/(^|-)(hover|active|focus|disabled|checked|selected|pressed)-(background-color|text-color|border-color|icon-color|color)$/.test(namePart)) {
          errors.push(`${tokenPath}: state segment in "${namePart}" must be placed as suffix (e.g. background-color-hover)`)
        }
        if (/(^|-)background(?!-(?:color|image|size|position|repeat|clip|mix|opacity|gradient)\b)(?=-|$)/.test(namePart)) {
          errors.push(`${tokenPath}: bare "background" in "${namePart}" is forbidden; use "background-color"`)
        }
        if (/(^|(?<!border)-)radius(-|$)/.test(namePart)) {
          errors.push(`${tokenPath}: bare "radius" in "${namePart}" is forbidden; use "border-radius"`)
        }
        if (pathParts[0] === 'internal' && /(^|-)border$/.test(namePart)) {
          errors.push(`${tokenPath}: internal register "${namePart}" must use "border-color" instead of bare "border"`)
        }
      }
      const valuesToCheck = [node.$value]
      const ext = node.$extensions?.sparknest
      if (ext) {
        for (const v of Object.values(ext)) {
          if (typeof v === 'string') valuesToCheck.push(v)
          else if (v && typeof v === 'object') {
            for (const sub of Object.values(v)) {
              if (typeof sub === 'string') valuesToCheck.push(sub)
            }
          }
        }
      }
      for (const val of valuesToCheck) {
        if (isBareRgbTuple(val)) {
          errors.push(`${tokenPath}: bare RGB channel tuple "${val}" is forbidden; use standard CSS <color>`)
        }
        if (typeof val === 'string' && /rgba?\(\s*var\(/.test(val)) {
          errors.push(`${tokenPath}: legacy rgb(var(...)) bare channel wrapper in "${val}" is forbidden; use color-mix() or direct var()`)
        }
      }
      flat.set(tokenPath, { ...node, $type: currentType })
      return
    }

    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue
      walk(child, [...pathParts, key], currentType)
    }
  }

  walk(tree, [], undefined)

  // Check DTCG `{a.b.c}` reference resolution and cycle detection
  const refRe = /\{([a-z0-9.-]+)\}/g
  for (const [tokenPath, token] of flat.entries()) {
    const rawValues = [token.$value]
    const ext = token.$extensions?.sparknest
    if (ext) {
      for (const v of Object.values(ext)) {
        if (typeof v === 'string') rawValues.push(v)
        else if (v && typeof v === 'object') {
          for (const sub of Object.values(v)) if (typeof sub === 'string') rawValues.push(sub)
        }
      }
    }
    for (const raw of rawValues) {
      if (typeof raw !== 'string') continue
      for (const match of raw.matchAll(refRe)) {
        if (!flat.has(match[1])) {
          errors.push(`${tokenPath}: unresolved DTCG reference "{${match[1]}}"`)
        }
      }
    }
  }

  // Cycle check on default `$value`
  for (const startPath of flat.keys()) {
    const seen = new Set([startPath])
    const queue = [startPath]
    while (queue.length) {
      const curr = queue.shift()
      const val = flat.get(curr)?.$value
      if (typeof val !== 'string') continue
      for (const m of val.matchAll(refRe)) {
        const next = m[1]
        if (next === startPath) {
          errors.push(`${startPath}: circular DTCG reference involving "{${curr}}"`)
          break
        }
        if (!seen.has(next) && flat.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }

  return { valid: errors.length === 0, errors, tokenCount: flat.size, flat }
}

const SLOT_MATCHERS = {
  radius: (t) => t.includes('radius'),
  'border-color': (t) =>
    (t.includes('border') && (t.includes('color') || t.endsWith('border'))) ||
    t.includes('outline-color') ||
    t.includes('line-color') ||
    t.includes('control-color'),
  'border-width': (t) =>
    (t.includes('border') && t.includes('width')) ||
    t.includes('line-size') ||
    t.includes('ring-width') ||
    t.includes('divider-width'),
  background: (t) =>
    /(?:^|-)(?:background|bg|bg-color|background-color|tonal-color|primary-color|thumb-color|track-color)(?:-|$)/.test(
      t,
    ),
  'text-color': (t) =>
    /(?:text-color|foreground-color|-color|-content|-title)$/.test(t),
  'checked-color': (t) =>
    t.includes('checked') ||
    t.includes('active-background') ||
    t.includes('background-color-active') ||
    t.includes('active-color') ||
    t.includes('color-active'),
  shadow: (t) => t.includes('shadow'),
  'backdrop-filter': (t) => t.includes('backdrop-filter') || t.includes('backdrop-blur'),
}

/**
 * Validates that a component's public token set satisfies its declared anatomical archetype.
 * Note: Field-based controls (`input`, `textarea`, `input-number`, `search`, `select`, `auto-complete`)
 * inherit shared `--{p}-field-*` tokens alongside their own namespace tokens.
 */
export function validateComponentArchetypes(
  componentTokenMap,
  { sharedFieldTokens = [], sharedButtonTokens = [] } = {},
) {
  const fieldInheritors = new Set([
    'field-decorator',
    'input',
    'textarea',
    'input-number',
    'input-tag',
    'search',
    'select',
    'auto-complete',
    'cascader',
    'tree-select',
    'people-select',
    'color-picker',
  ])
  const buttonInheritors = new Set(['split-button', 'fab'])
  const violations = []

  for (const [archetypeName, spec] of Object.entries(archetypesSpec.archetypes)) {
    for (const comp of spec.components) {
      if (!(comp in componentTokenMap)) continue
      const tokens = [
        ...(componentTokenMap[comp] ?? []),
        ...(fieldInheritors.has(comp) ? sharedFieldTokens : []),
        ...(buttonInheritors.has(comp) ? sharedButtonTokens : []),
      ]
      for (const reqSlot of spec.requiredSlots ?? []) {
        const matcher = SLOT_MATCHERS[reqSlot]
        assert.ok(matcher, `Unknown slot matcher: ${reqSlot}`)
        if (!tokens.some(matcher)) {
          violations.push({
            component: comp,
            archetype: archetypeName,
            missingSlot: reqSlot,
          })
        }
      }
    }
  }

  return { valid: violations.length === 0, violations }
}
