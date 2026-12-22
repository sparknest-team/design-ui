import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { build } from 'vite'
import { renderMarkdownDocument } from '../src/core/markdown.mjs'
import { expandGroupedDemoMarkdown, vueMarkdownDocs } from '../vite.mjs'

test('renderMarkdownDocument extracts headings, demos, and ignores literal fenced demos', () => {
  const workDir = join(tmpdir(), 'ds-md-fixture-' + process.pid)
  return (async () => {
    await mkdir(join(workDir, '__demos__'), { recursive: true })
    await writeFile(join(workDir, '__demos__', 'basic.vue'), '<template><button>Hi</button></template>\n')
    const md = `---
permalink: /zh-CN/components/button/
---

# Button

## 基础示例

\`\`\`html
<demo src="./__demos__/ignored.vue"></demo>
\`\`\`

<demo src="./__demos__/basic.vue" title="基本用法"></demo>

## Types

### ButtonOption

### ButtonSize

## CSS Variables

Use \`--c-button-color\` in [Theme Guide](/guide/theme.html).

| Name | Type |
| --- | --- |
| \`size\` | \`string\` |
`
    const rendered = renderMarkdownDocument({
      source: md,
      filePath: join(workDir, 'README.md'),
      root: workDir,
      isBuild: true,
      renderPreviewNode: ({ dep, sources }) => `<DEMO name="${dep.compName}" count="${sources.length}" />`,
    })
    assert.equal(rendered.title, 'Button')
    assert.deepEqual(rendered.headers, [
      { level: 2, title: '基础示例', slug: '基础示例' },
      { level: 2, title: 'Types', slug: 'types' },
      { level: 2, title: 'CSS Variables', slug: 'css-variables' },
    ])
    assert.match(rendered.html, /<h1 id="button" class="ds-md-heading ds-md-h1">/)
    assert.match(rendered.html, /<h2 id="css-variables" class="ds-md-heading ds-md-h2">/)
    assert.match(rendered.html, /<h3 id="buttonoption" class="ds-md-heading ds-md-h3">/)
    assert.match(rendered.html, /<table class="ds-md-table">/)
    assert.match(rendered.html, /<code class="ds-md-code">--c-button-color<\/code>/)
    assert.match(rendered.html, /<a href="\/guide\/theme\.html" class="ds-md-link">Theme Guide<\/a>/)
    assert.ok(!rendered.html.includes('header-anchor ds-md-link'))
    assert.equal(rendered.deps.length, 1)
    assert.match(rendered.html, /<DEMO name="VmiV/)
    assert.match(rendered.html, /ignored\.vue/)
    assert.ok(!rendered.html.includes('</demo>'))
  })().finally(() => rm(workDir, { recursive: true, force: true }))
})

test('vueMarkdownDocs builds a real Vite bundle with virtual:docs-site, demo source assets, and iframe html', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ds-vite-docs-'))
  const previewRoot = fileURLToPath(new URL('..', import.meta.url))
  try {
    await mkdir(join(root, 'docs', 'demos'), { recursive: true })
    await writeFile(
      join(root, 'docs', 'demos', 'hello.vue'),
      '<template><button type="button">Hello Demo</button></template>\n',
    )
    await writeFile(
      join(root, 'docs', 'demos', 'second.vue'),
      '<template><button type="button">Second Demo</button></template>\n',
    )
    await writeFile(
      join(root, 'docs', 'button.md'),
      '# Button\n\n## Example\n\n<demo src="./demos/hello.vue"></demo>\n\n<demo src="./demos/second.vue"></demo>\n',
    )
    await writeFile(
      join(root, 'index.html'),
      '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"></head><body><div id="app"></div><script type="module" src="/main.ts"></script></body></html>',
    )
    await writeFile(
      join(root, 'main.ts'),
      `import { createApp } from 'vue'
import { loaders, pages, searchIndexUrl } from 'virtual:docs-site'
import { iframeLoaders } from 'virtual:docs-iframes'
console.log(pages.length, Object.keys(iframeLoaders).length, searchIndexUrl)
createApp({ template: '<div />' }).mount('#app')
loaders['/button.html']()
`,
    )
    await build({
      root,
      configFile: false,
      logLevel: 'silent',
      resolve: {
        alias: {
          '@sparknest/ui-doc-preview-vue': join(previewRoot, 'dist/index.js'),
          vue: createRequire(join(previewRoot, 'package.json')).resolve('vue'),
          'vue-router': createRequire(join(previewRoot, 'package.json')).resolve('vue-router'),
        },
      },
      plugins: [
        vue(),
        vueMarkdownDocs({
          docsDir: 'docs',
          siteTitle: 'Test Docs',
          previewPackage: '@sparknest/ui-doc-preview-vue',
        }),
      ],
      build: { outDir: 'dist' },
    })

    const staticHtml = await readFile(join(root, 'dist', 'button.html'), 'utf8')
    const iframeHtml = await readFile(join(root, 'dist', '-iframe.html'), 'utf8')
    const demoAssets = await readdir(join(root, 'dist', '__demo-sources'))
    const searchIndex = JSON.parse(await readFile(join(root, 'dist', '__docs-search.json'), 'utf8'))
    assert.ok(iframeHtml.includes('<div id="app"></div>'))
    assert.match(staticHtml, /<title>Button \| Test Docs<\/title>/)
    assert.match(staticHtml, /<meta name="description" content="[^"]*Button/)
    assert.match(
      staticHtml,
      /<div id="app"><main id="main-content" class="ds-main ds-ssr-content"><article class="ds-md-doc">/,
    )
    assert.match(staticHtml, /<h1[^>]*>.*Button/)
    assert.match(staticHtml, /<div class="ds-ssr-demo"/)
    assert.ok(!staticHtml.includes('<DemoPreview'))
    assert.equal(demoAssets.length, 2)
    const builtAssets = await readdir(join(root, 'dist', 'assets'))
    assert.equal(
      builtAssets.some((name) => name.startsWith('hello-') || name.startsWith('second-')),
      false,
      'inline page demos must stay consolidated inside their owning page chunk instead of splitting into per-demo micro-chunks',
    )
    assert.equal(searchIndex.length, 1)
    assert.equal(searchIndex[0].path, '/button.html')
    assert.equal(searchIndex[0].title, 'Button')
    assert.match(searchIndex[0].excerpt, /Example/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('expandGroupedDemoMarkdown expands fenced demos, grouped example/index.vue demos, and inline vue imports', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ds-grouped-demo-'))
  try {
    await mkdir(join(root, 'src', 'button', 'docs'), { recursive: true })
    await mkdir(join(root, 'src', 'button', 'example', 'demos'), { recursive: true })
    await writeFile(join(root, 'src', 'button', 'example', 'demos', 'basic.vue'), '<template><button /></template>\n')
    await writeFile(
      join(root, 'src', 'button', 'example', 'messages.json'),
      JSON.stringify({ 'zh-CN': { basic: '基础按钮' }, 'en-US': { basic: 'Basic Button' } }),
    )
    await writeFile(
      join(root, 'src', 'button', 'example', 'index.vue'),
      `<script setup>\nimport BasicDemo from './demos/basic.vue'\nimport messages from './messages.json'\n</script>\n<template><section data-demo="basic"><BasicDemo /></section></template>\n`,
    )
    const zhDoc = join(root, 'src', 'button', 'docs', 'zh-CN.md')
    const expanded = expandGroupedDemoMarkdown('# Button\n\n## API\n', zhDoc)
    assert.match(expanded, /### 基础按钮/)
    assert.match(expanded, /<demo src="\.\.\/example\/demos\/basic\.vue"><\/demo>/)

    const fenced = expandGroupedDemoMarkdown(
      '```demo\n./demos/a.vue\n```\n\n```vue\nimport A from "./demos/b.vue"\n```\n',
      zhDoc,
    )
    assert.match(fenced, /<demo src="\.\/demos\/a\.vue"><\/demo>/)
    assert.match(fenced, /<demo inline src="\.\/demos\/b\.vue"><\/demo>/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('shared docs CSS uses explicit ds-md-* classes instead of bare tag selectors', async () => {
  const css = await readFile(new URL('../src/core/style.css', import.meta.url), 'utf8')
  for (const selector of [
    '.ds-md-heading',
    '.ds-md-h1',
    '.ds-md-h2',
    '.ds-md-h3',
    '.ds-md-h4',
    '.ds-md-table',
    '.ds-md-code',
    '.ds-md-pre',
    '.ds-md-link',
  ]) {
    assert.ok(css.includes(selector), `missing ${selector}`)
  }
  assert.doesNotMatch(css, /\.ds-md-doc\s+h[1-6]\b/)
  assert.doesNotMatch(css, /\.ds-md-doc\s+:not\(pre\)\s*>\s*code\b/)
  assert.doesNotMatch(css, /\.ds-md-doc\s+>\s*table\b/)
})

test('built package exports compiled ESM, declarations, combined CSS, and does not exclude itself from optimizeDeps', async () => {
  const distIndexJs = await readFile(new URL('../dist/index.js', import.meta.url), 'utf8')
  const distStyleCss = await readFile(new URL('../dist/style.css', import.meta.url), 'utf8')
  const distIndexDts = await readFile(new URL('../dist/index.d.ts', import.meta.url), 'utf8')
  const distScrollHashDts = await readFile(new URL('../dist/scroll-hash.d.ts', import.meta.url), 'utf8')

  assert.ok(
    distIndexJs.includes('__DEMO_PLAYGROUND__'),
    'dist/index.js must preserve __DEMO_PLAYGROUND__ for consumers',
  )
  assert.ok(distIndexJs.includes('import.meta.env?.BASE_URL'), 'dist/index.js must preserve import.meta.env?.BASE_URL')
  assert.ok(distStyleCss.includes('.ds-md-heading'), 'dist/style.css must include core styles')
  assert.match(distStyleCss, /\[data-v-[a-f0-9]+\]/, 'dist/style.css must include compiled Vue SFC scoped styles')
  assert.match(distIndexDts, /export \* from ['"]\.\/adapter\/index['"]/)
  assert.match(distScrollHashDts, /installScrollHash/)

  const plugins = vueMarkdownDocs({ docsDir: 'docs' })
  const docsPlugin = plugins.find((p) => p?.name === 'ds-vue-markdown-docs')
  const pluginConfig = docsPlugin?.config?.()
  assert.equal(pluginConfig?.optimizeDeps?.exclude, undefined)
})

test('renderMarkdownDocument applies non-root base prefix once to root-relative markdown links', () => {
  const workDir = join(tmpdir(), 'ds-md-base-' + process.pid)
  return (async () => {
    await mkdir(workDir, { recursive: true })
    const md =
      '# Guide\n\n[Quickstart](/zh-CN/guide/quickstart/) · [Theme](/guide/theme.html) · [External](https://maple.show/) · [Anchor](#top)\n'
    const rendered = renderMarkdownDocument({
      source: md,
      filePath: join(workDir, 'README.md'),
      root: workDir,
      base: '/vue/',
      isBuild: true,
      normalizeLink: (href) => (href === '/guide/theme.html' ? '/vue/zh-CN/guide/theme/' : href),
      renderPreviewNode: () => '',
    })
    assert.match(rendered.html, /href="\/vue\/zh-CN\/guide\/quickstart\/"/)
    assert.match(rendered.html, /href="\/vue\/zh-CN\/guide\/theme\/"/)
    assert.match(rendered.html, /href="https:\/\/maple\.show\/"/)
    assert.match(rendered.html, /href="#top"/)
  })().finally(() => rm(workDir, { recursive: true, force: true }))
})

test('vueMarkdownDocs preserves frontmatter rewritten inside resolvePage content', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ds-vite-frontmatter-'))
  const previewRoot = fileURLToPath(new URL('..', import.meta.url))
  try {
    await mkdir(join(root, 'docs'), { recursive: true })
    await writeFile(
      join(root, 'docs', 'home.md'),
      '---\npermalink: /\nhome: true\nactions:\n  - text: Quickstart\n    link: /guide/quickstart/\n---\n\n# Home\n',
    )
    await writeFile(
      join(root, 'index.html'),
      '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app"></div><script type="module" src="/main.ts"></script></body></html>',
    )
    await writeFile(join(root, 'main.ts'), "import { pages } from 'virtual:docs-site'\nwindow.__PAGES__ = pages\n")
    await build({
      root,
      configFile: false,
      logLevel: 'silent',
      resolve: {
        alias: {
          '@sparknest/ui-doc-preview-vue': join(previewRoot, 'dist/index.js'),
          vue: createRequire(join(previewRoot, 'package.json')).resolve('vue'),
          'vue-router': createRequire(join(previewRoot, 'package.json')).resolve('vue-router'),
        },
      },
      plugins: [
        vue(),
        vueMarkdownDocs({
          docsDir: 'docs',
          siteTitle: 'Frontmatter Test',
          previewPackage: '@sparknest/ui-doc-preview-vue',
          resolvePage: (_filePath, raw) => ({
            path: '/zh-CN/',
            lang: 'zh-CN',
            content: raw.replace('link: /guide/quickstart/', 'link: /zh-CN/guide/quickstart/'),
          }),
        }),
      ],
      build: { outDir: 'dist' },
    })

    const assetsDir = join(root, 'dist', 'assets')
    const assets = await readdir(assetsDir)
    const contents = await Promise.all(assets.map((name) => readFile(join(assetsDir, name), 'utf8')))
    assert.equal(
      contents.some((text) => text.includes('/zh-CN/guide/quickstart/')),
      true,
    )
    assert.equal(
      contents.some((text) => text.includes('link:"/guide/quickstart/"') || text.includes('"/guide/quickstart/"')),
      false,
    )
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('vueMarkdownDocs resolves relative image imports from nested markdown pages against source filePath', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ds-vite-rel-assets-'))
  const previewRoot = fileURLToPath(new URL('..', import.meta.url))
  // 1x1 transparent PNG
  const tinyPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  )
  try {
    await mkdir(join(root, 'docs', 'guide', 'style'), { recursive: true })
    await mkdir(join(root, 'docs', 'assets', 'alignment'), { recursive: true })
    await writeFile(join(root, 'docs', 'assets', 'alignment', 'diagram.png'), tinyPng)
    await writeFile(
      join(root, 'docs', 'guide', 'style', 'alignment.md'),
      '# Alignment\n\n<img src="../../assets/alignment/diagram.png" alt="Alignment diagram" />\n',
    )
    await writeFile(
      join(root, 'index.html'),
      '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app"></div><script type="module" src="/main.ts"></script></body></html>',
    )
    await writeFile(
      join(root, 'main.ts'),
      "import { loaders } from 'virtual:docs-site'\nloaders['/guide/style/alignment.html']()\n",
    )
    await build({
      root,
      configFile: false,
      logLevel: 'silent',
      resolve: {
        alias: {
          '@sparknest/ui-doc-preview-vue': join(previewRoot, 'dist/index.js'),
          vue: createRequire(join(previewRoot, 'package.json')).resolve('vue'),
          'vue-router': createRequire(join(previewRoot, 'package.json')).resolve('vue-router'),
        },
      },
      plugins: [
        vue(),
        vueMarkdownDocs({
          docsDir: 'docs',
          siteTitle: 'Relative Asset Test',
          previewPackage: '@sparknest/ui-doc-preview-vue',
        }),
      ],
      build: { outDir: 'dist', assetsInlineLimit: 0 },
    })

    const assets = await readdir(join(root, 'dist', 'assets'))
    assert.equal(
      assets.some((name) => name.startsWith('diagram') && name.endsWith('.png')),
      true,
    )
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
