import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { checkAuthoredDocuments } from './public-docs-check.mjs'

test('localized demo references match by path without a filename registry', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-authoring-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const docs = path.join(root, 'packages/ui/src/sample-picker/docs')
  fs.mkdirSync(path.join(docs, 'en-US'), { recursive: true })
  for (const name of ['a.vue', 'en-US/a.vue', 'b.zh-CN.vue', 'b.en-US.vue', 'shared.vue', 'other.vue']) {
    fs.writeFileSync(path.join(docs, name), '<template><div /></template>')
  }
  function page(locale, files) {
    const demos = files.map((file) => ['```demo', './' + file, '```'].join('\n'))
    fs.writeFileSync(path.join(docs, locale + '.md'), '# Sample picker\n\n## Examples\n\n' + demos.join('\n\n') + '\n')
  }
  const check = () => checkAuthoredDocuments({ root, platform: 'maple' }).issues.map((row) => row.issue)
  page('zh-CN', ['a.vue', 'b.zh-CN.vue', 'shared.vue'])
  page('en-US', ['shared.vue', 'en-US/a.vue', 'b.en-US.vue'])
  assert.deepEqual(check(), [])
  page('en-US', ['shared.vue', 'other.vue', 'b.en-US.vue'])
  assert.ok(check().includes('Missing matching example: a.vue'))
  page('en-US', ['shared.vue', 'a.vue', 'b.zh-CN.vue'])
  assert.ok(check().includes('Use the localized example: ./a.vue'))
  assert.ok(check().includes('Wrong example language: ./b.zh-CN.vue'))
  page('en-US', ['shared.vue', 'en-US/a.vue', 'b.en-US.vue'])
  fs.unlinkSync(path.join(docs, 'en-US/a.vue'))
  assert.deepEqual(check(), ['Missing example: ./en-US/a.vue'])
})
