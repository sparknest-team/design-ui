#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const entries = {
  'public-docs-check': 'bin/public-docs-check.mjs',
  matrix: 'browser/matrix.mjs',
  'native-acceptance': 'browser/native-acceptance.mjs',
}
const [name, ...args] = process.argv.slice(2)
if (!Object.hasOwn(entries, name)) throw new Error('Available checks: ' + Object.keys(entries).join(', '))
const packed = fileURLToPath(new URL('../quality/' + entries[name], import.meta.url))
const workspace = fileURLToPath(new URL('../../../' + entries[name], import.meta.url))
const entry = existsSync(packed) ? packed : workspace
const result = spawnSync(process.execPath, [entry, ...args], { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
