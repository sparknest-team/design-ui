import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inventory, runCheck } from './api-naming-check.mjs'
import './api-naming-unit.test.mjs'

test('both lint paths enforce the checker and the real registry covers current declarations', () => {
  const workspace = fileURLToPath(new URL('../../', import.meta.url))
  const registry = JSON.parse(readFileSync(resolve(workspace, 'design-ui/configs/api-naming.json'), 'utf8'))
  const files = ['cedar-design-web/packages/ui/src', 'maple-design-mobile/packages/ui/src'].flatMap((p) =>
    inventory(resolve(workspace, p)),
  )
  assert.deepEqual(runCheck(registry, files), [])
  const c = JSON.parse(readFileSync(resolve(workspace, 'cedar-design-web/packages/ui/package.json'), 'utf8'))
  const m = JSON.parse(readFileSync(resolve(workspace, 'maple-design-mobile/package.json'), 'utf8'))
  assert.match(c.scripts.lint, /api-naming-check\.mjs/)
  assert.match(m.scripts['lint:check'], /check:api-naming/)
  assert.match(m.scripts['check:api-naming'], /api-naming-check\.mjs/)
})
