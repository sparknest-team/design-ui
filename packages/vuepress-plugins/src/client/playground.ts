import { loadSource } from './source-data'

export interface PlaygroundLibrary {
  name: string
  version: string
  iconsVersion: string
  vueVersion: string
  demoDependencies: Record<string, string>
}

interface PlaygroundSource {
  projectPath: string
  sourceUrl?: string
  rawCode?: string
}

export async function createPlaygroundProject(sources: PlaygroundSource[], library: PlaygroundLibrary, english: boolean, assetBase?: string) {
  const files: Record<string, string> = {}
  const entry = sources[0].projectPath
  const cedar = library.name === '@cedar-design/ui-vue'
  const icons = library.name.replace('/ui-vue', '/icons-vue')
  const locale = english ? 'en-US' : 'zh-CN'
  const localeSetup = cedar
    ? `import { addI18nMessages, cedarEnUS, useLocale } from '${library.name}'
addI18nMessages({ 'en-US': cedarEnUS })
useLocale('${locale}')`
    : `import { Locale } from '${library.name}'
Locale.add('en-US', Locale.enUS)
Locale.use('${locale}')`

  await Promise.all(sources.map(async source => {
    files[source.projectPath] = source.sourceUrl
      ? (await loadSource(source.sourceUrl)).rawCode
      : decodeURIComponent(source.rawCode ?? '')
  }))
  const sourceCode = Object.values(files).join('\n')
  const dependencies: Record<string, string> = {
    vue: library.vueVersion, [library.name]: library.version, [icons]: library.iconsVersion,
  }
  for (const [name, version] of Object.entries(library.demoDependencies)) {
    if (sourceCode.includes("'" + name) || sourceCode.includes('"' + name)) dependencies[name] = version
  }
  const publicAssets: Record<string, string> = {}
  if (assetBase) {
    for (const match of sourceCode.matchAll(/["'](\/(?!\/)[^"'<>\s]*\.(?:png|jpe?g|gif|webp|svg|avif|mp4|woff2?))["']/gi)) {
      publicAssets[match[1]] = new URL(match[1].slice(1), assetBase).href
    }
  }
  files['main.js'] = `import { createApp } from 'vue'
import UI from '${library.name}'
import * as Icons from '${icons}'
import '${icons}/style.css'
import '${library.name}/style'
import Demo from ${JSON.stringify('./' + entry)}
${localeSetup}

const app = createApp(Demo).use(UI)
for (const [name, icon] of Object.entries(Icons)) {
  if (name.startsWith('Icon') && icon.install) app.use(icon)
}
app.mount('#app')
`
  files['index.html'] = `<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div><script type="module" src="/main.js"></script></html>`
  if (cedar && sourceCode.includes('src/locale/lang/')) {
    files['cedar-en.js'] = `export { cedarEnUS as default } from '${library.name}'`
    files['cedar-zh.js'] = `export { cedarZhCN as default } from '${library.name}'`
  }
  files['vite.config.js'] = `import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import jsx from '@vitejs/plugin-vue-jsx'
import { resolve, relative, dirname } from 'node:path'

// Documentation adapters import components from the local library source tree.
const publishedComponents = {
  name: 'published-components',
  enforce: 'pre',
  configureServer(server) {
    const assets = ${JSON.stringify(publicAssets)}
    server.middlewares.use((req, res, next) => {
      const url = assets[req.url?.split('?')[0]]
      if (typeof url !== 'string') return next()
      res.writeHead(302, { Location: url }).end()
    })
  },
  async resolveId(id, importer) {
    if (!importer || !importer.startsWith(resolve('demo') + '/') || !id.startsWith('.')) return
    const subpath = relative(resolve('demo/src'), resolve(dirname(importer), id))
    if (subpath.startsWith('..') || !subpath || subpath.includes('/__demos__/') || subpath.includes('/example/')) return
    if (subpath === 'locale/lang/en-us') return resolve('cedar-en.js')
    if (subpath === 'locale/lang/zh-cn') return resolve('cedar-zh.js')
    return this.resolve('${library.name}/' + subpath, importer, { skipSelf: true })
  }
}

export default defineConfig({ plugins: [publishedComponents, vue(), jsx()] })
`
  files['package.json'] = JSON.stringify({
    name: 'component-demo', private: true, type: 'module', scripts: { dev: 'vite --host 0.0.0.0' },
    dependencies,
    devDependencies: { vite: '^6.3.0', '@vitejs/plugin-vue': '^5.2.0', '@vitejs/plugin-vue-jsx': '^4.2.0', less: '^4.2.0', sass: '^1.80.0' },
  }, null, 2)
  return { files, entry }
}

function encodeSource(source: string) {
  return btoa(Array.from(new TextEncoder().encode(source), byte => String.fromCharCode(byte)).join(''))
}

// The SFC Playground accepts a UTF-8/base64 file map in its URL fragment.
// Keep App.vue byte-for-byte editable; install the UI plugin in the Vue entry.
export function vuePlaygroundUrl(code: string, library: PlaygroundLibrary, english: boolean, assetBase?: string) {
  const needsBundler = [
    /<(?:style|script|template)\b[^>]*\bsrc\s*=/i,
    /<(?:style|template)\b[^>]*\blang\s*=/i,
    /<script\b[^>]*lang=["'](?:jsx|tsx)["']/i,
    /<(?:c|m|mp)-icon-/i,
    /\bimport\s*\(/,
  ].some(pattern => pattern.test(code))
  if (needsBundler || code.length > 48000) return
  // Relative modules, npm imports and asset imports need the full Vite project.
  for (const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*)["']([^"']+)["']/g)) {
    if (match[1] !== 'vue') return
  }
  const cedar = library.name === '@cedar-design/ui-vue'
  const brand = cedar ? 'Cedar' : 'Maple'
  const cdn = 'https://cdn.jsdelivr.net/npm/'
  const bundle = cdn + library.name + '@' + library.version + '/umd/' + brand.toLowerCase()
  const vue = cdn + 'vue@' + library.vueVersion + '/dist/vue.esm-browser.prod.js'
  const locale = english ? 'en-US' : 'zh-CN'
  const setup = cedar
    ? `UI.addI18nMessages({ 'en-US': UI.cedarEnUS }); UI.useLocale('${locale}')`
    : `UI.Locale.add('en-US', UI.Locale.enUS); UI.Locale.use('${locale}')`
  const baseSetup = assetBase ? `const base = document.createElement('base')
base.href = ${JSON.stringify(assetBase)}
document.head.prepend(base)` : ''
  const runtime = `import * as Vue from '${vue}'
export * from '${vue}'
globalThis.Vue = Vue
await import('${bundle}.js')
const UI = globalThis.${brand}
${setup}
${baseSetup}
const style = document.createElement('link')
style.rel = 'stylesheet'
style.href = '${bundle}.css'
document.head.append(style)
export function createApp(...args) {
  return Vue.createApp(...args).use(UI.default)
}`
  const imports = { vue: 'data:text/javascript;base64,' + encodeSource(runtime) }
  return 'https://play.vuejs.org/#' + encodeSource(JSON.stringify({
    'App.vue': code, 'import-map.json': JSON.stringify({ imports }), _version: library.vueVersion,
  }))
}

export async function openPlayground(sources: PlaygroundSource[], library: PlaygroundLibrary, english: boolean) {
  // Open synchronously while the click still carries user activation. Source assets load lazily.
  const tab = window.open('about:blank', '_blank')
  if (!tab) throw new Error('Popup blocked')
  tab.opener = null
  try {
    tab.document.body.textContent = english ? 'Loading demo…' : '正在加载示例…'
    const assetBase = new URL(import.meta.env.BASE_URL || '/', window.location.origin).href
    const { files, entry } = await createPlaygroundProject(sources, library, english, assetBase)
    if (sources.length === 1 && entry.endsWith('.vue')) {
      const url = vuePlaygroundUrl(files[entry], library, english, assetBase)
      if (url) {
        tab.location.replace(url)
        return
      }
    }
    const doc = tab.document
    const form = doc.createElement('form')
    form.method = 'post'
    form.action = 'https://stackblitz.com/run?startScript=dev&file=' + encodeURIComponent(entry)
    const fields: Record<string, string> = {
      'project[title]': library.name + ' · ' + entry.split('/').pop(),
      'project[description]': library.name + ' component demo',
      'project[template]': 'node',
    }
    for (const [name, code] of Object.entries(files)) fields['project[files][' + name + ']'] = code
    for (const [name, value] of Object.entries(fields)) {
      const input = doc.createElement('input')
      input.type = 'hidden'
      input.name = name
      input.value = value
      form.append(input)
    }
    doc.body.append(form)
    form.submit()
  } catch (error) {
    tab.close()
    throw error
  }
}
