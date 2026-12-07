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
  const chinese = path.join(docs, 'zh-CN.md')
  const original = fs.readFileSync(chinese, 'utf8')
  fs.appendFileSync(chinese, '\n## Types\n\n### 编辑与确认\n\n按下 Enter 确认。\n\n### PickerOption\n\n选项数据。\n')
  assert.ok(check().includes('Move usage or API details out of Types: 编辑与确认'))
  assert.ok(!check().includes('Move usage or API details out of Types: PickerOption'))
  fs.writeFileSync(chinese, original)
  page('en-US', ['shared.vue', 'other.vue', 'b.en-US.vue'])
  assert.ok(check().includes('Missing matching example: a.vue'))
  page('en-US', ['shared.vue', 'a.vue', 'b.zh-CN.vue'])
  assert.ok(check().includes('Use the localized example: ./a.vue'))
  assert.ok(check().includes('Wrong example language: ./b.zh-CN.vue'))
  page('en-US', ['shared.vue', 'en-US/a.vue', 'b.en-US.vue'])
  const english = path.join(docs, 'en-US.md')
  fs.appendFileSync(
    english,
    '\n#### Configuration reference for this comparison\n\n| Configuration | Purpose | Related examples |\n| --- | --- | --- |\n| size | Width | Basic |\n',
  )
  assert.ok(check().includes('Generated comparison table repeats the component API'))
  page('en-US', ['shared.vue', 'en-US/a.vue', 'b.en-US.vue'])
  fs.appendFileSync(english, '\n### `<MenuOption>`\n\nItem configuration.\n')
  assert.ok(check().some((issue) => issue.includes('Use the component name without tag syntax')))
  page('en-US', ['shared.vue', 'en-US/a.vue', 'b.en-US.vue'])
  fs.unlinkSync(path.join(docs, 'en-US/a.vue'))
  assert.deepEqual(check(), ['Missing example: ./en-US/a.vue'])
})
