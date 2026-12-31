import assert from 'node:assert/strict'
import test from 'node:test'
import { compileSystemLess, compileValueExpression, dtcgPathToCssVar } from '../src/compiler.mjs'
import { fromSeed } from '../src/from-seed.mjs'
import {
  formatHex,
  generateOklchScale,
  oklchToSrgb,
  parseCssColor,
  pickReadableOnSolid,
  srgbToOklch,
  wcagContrast,
} from '../src/oklch.mjs'
import { isBareRgbTuple, validateComponentArchetypes, validateDtcgTree } from '../src/validator.mjs'

test('OKLCH color space round-trips hex colors accurately and rejects bare RGB tuples', () => {
  for (const hex of ['#00bebe', '#3491fa', '#f53f3f', '#eaff68', '#17224b', '#ffffff', '#000000']) {
    const rgb = parseCssColor(hex)
    const lch = srgbToOklch(rgb)
    const back = formatHex(oklchToSrgb(lch))
    assert.equal(back, hex, `Round-trip mismatch for ${hex}`)
  }
  assert.throws(() => parseCssColor('0, 190, 190'), /Bare RGB channel tuples are forbidden/)
  assert.equal(isBareRgbTuple('232, 255, 251'), true)
  assert.equal(isBareRgbTuple('#e8fffb'), false)
})

test('Auto-contrast picks dark ink on bright brand fills (#EAFF68 lime / #FFC76B amber) and white ink on rich fills', () => {
  assert.equal(pickReadableOnSolid('#eaff68', { darkInk: '#17224b' }), '#17224b')
  assert.equal(pickReadableOnSolid('#ffc76b', { darkInk: '#17224b' }), '#17224b')
  assert.equal(pickReadableOnSolid('#00bebe', { darkInk: '#17224b' }), '#ffffff')
  assert.equal(pickReadableOnSolid('#4f46e5', { darkInk: '#17224b' }), '#ffffff')

  const scale = generateOklchScale('#00bebe', { mode: 'light' })
  assert.equal(scale.length, 10)
  assert.equal(scale[5], '#00bebe')
  for (const step of scale) {
    assert.match(step, /^#[0-9a-f]{6}$/)
  }
})

test('fromSeed generates contrast-safe, bare-channel-free themes across Firefly dual-brand, Neo-brutalist, and Glassmorphic styles', () => {
  const firefly = fromSeed(
    {
      primary: '#eaff68',
      accent: '#816ce0',
      surface: '#ffffff',
      content: '#17224b',
      radius: 'pill',
    },
    { prefix: 'mp' },
  )
  assert.equal(firefly['--mp-sys-color-action-primary'], '#eaff68')
  assert.equal(firefly['--mp-sys-color-accent'], '#816ce0')
  assert.equal(firefly['--mp-sys-color-content-on-action'], '#17224b')
  assert.equal(firefly['--mp-sys-color-content-on-accent'], '#ffffff')
  assert.equal(firefly['--mp-sys-control-border-radius'], 'var(--mp-sys-radius-pill)')
  assert.equal('--mp-color-neutral-1' in firefly, false)
  assert.ok(wcagContrast(firefly['--mp-sys-color-content-on-action'], '#eaff68') > 10)
  for (const [k, v] of Object.entries(firefly)) {
    assert.equal(isBareRgbTuple(v), false, `${k} emitted bare RGB tuple: ${v}`)
  }

  for (const seed of ['#000000', '#0f172a', '#6366f1', '#eaff68', '#ffffff']) {
    const lightL = generateOklchScale(seed, { mode: 'light' }).map((hex) => srgbToOklch(parseCssColor(hex)).l)
    for (let i = 1; i < lightL.length; i++) assert.ok(lightL[i] <= lightL[i - 1] + 0.005)
    const darkL = generateOklchScale(seed, { mode: 'dark' }).map((hex) => srgbToOklch(parseCssColor(hex)).l)
    for (let i = 1; i < darkL.length; i++) assert.ok(darkL[i] >= darkL[i - 1] - 0.005)
  }

  const whiteDark = fromSeed({ primary: '#ffffff', mode: 'dark' }, { prefix: 'c' })
  assert.equal(whiteDark['--c-primary-6'], '#ffffff')
  assert.equal(whiteDark['--c-sys-color-content-on-action'], '#17171a')

  const hslZeroBlur = fromSeed({ primary: 'hsl(239 84% 67% / 50%)', backdropBlur: '0px' }, { prefix: 'c' })
  assert.match(hslZeroBlur['--c-primary-6'], /^#[0-9a-f]{6}$/)
  assert.equal(hslZeroBlur['--c-sys-backdrop-filter-popup'], 'none')
  assert.equal(hslZeroBlur['--c-sys-color-surface-overlay'], '#ffffff')

  const sharedDark = fromSeed({ primary: '#eaff68', content: '#17224b', mode: 'dark' }, { prefix: 'mp' })
  assert.ok(srgbToOklch(parseCssColor(sharedDark['--mp-sys-color-content-primary'])).l > 0.85)
  assert.equal(sharedDark['--mp-sys-color-content-on-action'], '#17224b')

  const brutal = fromSeed(
    {
      primary: '#ff5c00',
      radius: 'none',
      borderWidth: '2px',
      shadow: 'brutal',
      backdropBlur: 'md',
    },
    { prefix: 'c' },
  )
  assert.equal(brutal['--c-sys-radius-md'], '0px')
  assert.equal(brutal['--c-sys-border-width'], '2px')
  assert.match(brutal['--c-sys-shadow-md'], /4px 4px 0px/)
  assert.equal(brutal['--c-sys-backdrop-filter-popup'], 'blur(14px)')
})

test('DTCG validator & compiler reject bare RGB channels and compile platform CSS variables', () => {
  const bad = validateDtcgTree({
    ref: {
      'primary-6': { $type: 'color', $value: '0, 190, 190' },
    },
  })
  assert.equal(bad.valid, false)
  assert.match(bad.errors[0], /bare RGB channel tuple/)

  const goodTree = {
    ref: {
      'primary-6': { $type: 'color', $value: '#00bebe' },
    },
    sys: {
      'color-action-primary': { $type: 'color', $value: '{ref.primary-6}' },
      'control-height-md': {
        $type: 'dimension',
        $value: '32px',
        $extensions: { sparknest: { cedar: '32px', maple: '48px' } },
      },
    },
  }
  const res = validateDtcgTree(goodTree)
  assert.equal(res.valid, true)
  assert.equal(dtcgPathToCssVar('sys.color-action-primary', 'c'), '--c-sys-color-action-primary')
  assert.equal(
    compileValueExpression('color-mix(in srgb, {sys.color-action-primary} 12%, transparent)', 'mp'),
    'color-mix(in srgb, var(--mp-sys-color-action-primary) 12%, transparent)',
  )
  const mapleLess = compileSystemLess({
    flat: res.flat,
    platform: 'maple',
    prefix: 'mp',
    darkAttr: 'maple-theme',
  })
  assert.match(mapleLess, /--mp-sys-control-height-md: 48px;/)
})

test('Anatomy archetype validator detects missing mandatory visual slots', () => {
  const check = validateComponentArchetypes({
    button: ['border-radius', 'primary-color', 'solid-text-color'],
  })
  assert.equal(check.valid, false)
  const missing = check.violations.map((v) => v.missingSlot)
  assert.deepEqual(missing, ['border-color', 'border-width'])
})
