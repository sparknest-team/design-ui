#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const entries = {
  'api-naming-check': 'bin/api-naming-check.mjs',
  'case-paths-check': 'bin/case-paths-check.mjs',
  'check-major-release': 'bin/check-major-release.mjs',
  'ci-toolchain-check': 'bin/ci-toolchain-check.mjs',
  eval: 'bin/eval-harness.mjs',
  'package-check': 'bin/package-check.mjs',
  'publish-metadata-check': 'bin/publish-metadata-check.mjs',
  'published-environment-check': 'bin/published-environment-check.mjs',
  'runtime-dependency-check': 'bin/runtime-dependency-check.mjs',
  'spec-check': 'bin/spec-check.mjs',
  'vue-compat-check': 'bin/vue-compat-check.mjs',
}
const [name, ...args] = process.argv.slice(2)
if (!Object.hasOwn(entries, name)) throw new Error('Available checks: ' + Object.keys(entries).join(', '))
const entry = fileURLToPath(new URL('../quality/' + entries[name], import.meta.url))
const result = spawnSync(process.execPath, [entry, ...args], { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
