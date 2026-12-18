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
  assert.equal(tokens.system.length, 110)
  assert.equal(components.length, 61)
  assert.deepEqual(Object.keys(tokens.components).sort(), [...components].sort())
  assert.equal(new Set(tokens.system).size, tokens.system.length)
  for (const [component, names] of Object.entries(tokens.components)) {
    assert.equal(new Set(names).size, names.length, `${component}: duplicate token names`)
  }
})
