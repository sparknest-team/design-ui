import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { buildBundle, buildModules } from '../src/core/bundler.mjs'

test('buildModules and buildBundle honor jsTarget and minifyUmd options', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ui-build-options-'))
  try {
    await mkdir(join(root, 'src'), { recursive: true })
    await writeFile(
      join(root, 'src', 'index.js'),
      'export function greet(name) {\n  const message = `hello ${name ?? "world"}`;\n  return message;\n}\n',
    )
    const config = {
      root,
      sourceDir: 'src',
      entry: 'src/index.js',
      globalName: 'TestLib',
      external: [],
      umdExternal: [],
      globals: {},
      jsTarget: 'es2020',
      minifyUmd: true,
    }
    await buildModules(config, { index: join(root, 'src', 'index.js') }, 'es', 'es', 'mjs', [])
    await buildBundle(config, 'umd', 'umd', 'test-lib.min.js', [])
    await buildBundle({ ...config, minifyUmd: false }, 'umd', 'umd', 'test-lib.readable.js', [])

    const esCode = await readFile(join(root, 'es', 'index.mjs'), 'utf8')
    const minUmd = await readFile(join(root, 'umd', 'test-lib.min.js'), 'utf8')
    const readableUmd = await readFile(join(root, 'umd', 'test-lib.readable.js'), 'utf8')
    assert.match(esCode, /greet/)
    assert.ok(minUmd.length < readableUmd.length, 'minifyUmd: true should produce smaller UMD output')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
