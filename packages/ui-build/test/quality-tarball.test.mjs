import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, symlink } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

test('runtime dependency checker loads from the published file layout with only its TypeScript peer', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'quality-package-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const cwd = fileURLToPath(new URL('../', import.meta.url))
  const tarball = execFileSync('pnpm', ['pack', '--pack-destination', directory], { cwd, encoding: 'utf8' })
    .trim().split('\n').at(-1)
  execFileSync('tar', ['-xzf', tarball, '-C', directory])
  const peerDirectory = join(directory, 'node_modules')
  await mkdir(peerDirectory)
  const require = createRequire(import.meta.url)
  await symlink(dirname(require.resolve('typescript/package.json')), join(peerDirectory, 'typescript'), 'dir')
  const checker = await import(pathToFileURL(join(directory, 'package/quality/bin/runtime-dependency-check.mjs')))
  assert.equal(typeof checker.auditRuntimeDependencies, 'function')
})
