import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { generateVueIcons } from '../src/index.mjs'

test('generates a public Vue export and detects changes in the generated files', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'design-icons-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const svgRoot = join(root, 'svg')
  const sourceRoot = join(root, 'src')
  await mkdir(svgRoot)
  await writeFile(join(svgRoot, 'arrow.svg'), '<svg viewBox="0 0 16 16"><path d="M0 0h8v8z"/></svg>')
  const options = { svgRoot, sourceRoot, exportPrefix: 'Icon' }
  const generated = await generateVueIcons(options)
  assert.equal(generated.iconCount, 1)
  const entry = join(sourceRoot, 'index.ts')
  assert.match(await readFile(entry, 'utf8'), /export \{ IconArrow \}/)
  await generateVueIcons({ ...options, check: true })
  await writeFile(entry, '')
  await assert.rejects(generateVueIcons({ ...options, check: true }), /stale:[\s\S]*index\.ts/)
})
