import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSharedSourceContract } from './shared-source-contract.mjs'
import './shared-source-unit.test.mjs'

test('both independent shared copies have identical source inventory, runtime, types and notices', () => {
  assert.ok(checkSharedSourceContract() >= 10)
})
