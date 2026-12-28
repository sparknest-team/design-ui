import assert from 'node:assert/strict'
import test from 'node:test'
import { themeContract } from './index.mjs'

test('the theme contract contains only name-level sections', () => {
  assert.deepEqual(Object.keys(themeContract).sort(), [
    '$schema',
    'components',
    'platformExtensions',
    'prefixes',
    'rules',
    'tokens',
    'version',
  ])
  assert.deepEqual(Object.keys(themeContract.tokens).sort(), ['components', 'system'])
})

test('system and component token names are unique within their namespaces', () => {
  const { components, tokens } = themeContract
  assert.equal(tokens.system.length, 116)
  assert.equal(components.length, 61)
  assert.deepEqual(Object.keys(tokens.components).sort(), [...components].sort())
  assert.equal(new Set(tokens.system).size, tokens.system.length)
  for (const [component, names] of Object.entries(tokens.components)) {
    assert.equal(new Set(names).size, names.length, `${component}: duplicate token names`)
  }
})

test('theme override checker rejects internal, private _components, and undefined helper overrides', async () => {
  const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { checkThemeOverrides } = await import('./core/checker.mjs')

  const root = mkdtempSync(join(tmpdir(), 'theme-contract-vue-'))
  try {
    mkdirSync(join(root, 'style/theme'), { recursive: true })
    mkdirSync(join(root, '_components/selected-options/style'), { recursive: true })
    mkdirSync(join(root, 'themes'), { recursive: true })

    writeFileSync(join(root, 'style/theme/system.less'), ':root {\n  --mp-sys-option-border-radius: 4px;\n}\n')
    writeFileSync(
      join(root, '_components/selected-options/style/token.less'),
      ':root {\n  --mp-field-presentation-gap: 6px;\n}\n',
    )
    writeFileSync(join(root, 'themes/index.ts'), "export default { '--mp-sys-option-border-radius': '12px' }\n")
    checkThemeOverrides('Maple fixture', root, 'mp')

    writeFileSync(join(root, 'themes/index.ts'), "export default { '--mp-field-presentation-gap': '8px' }\n")
    assert.throws(() => checkThemeOverrides('Private override', root, 'mp'), /private _components token/)

    writeFileSync(join(root, 'themes/index.ts'), "const set = (k, v) => void [k, v]; set('internal-secret', '1px')\n")
    assert.throws(() => checkThemeOverrides('Helper internal override', root, 'mp'), /internal token/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
