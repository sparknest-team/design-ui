import { createHash } from 'node:crypto'
import { globSync, readFileSync, realpathSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { transform } from 'sucrase'

function canonicalFile(filePath) {
  try {
    return realpathSync(filePath)
  } catch {
    return resolve(filePath)
  }
}

export function createSourceAssetsStore() {
  return new Map()
}

export function clearPageSources(store, pagePath) {
  for (const [key, entry] of store) {
    if (entry.pagePath === pagePath) store.delete(key)
  }
}

export function getSourcePages(store, filePath) {
  if (!filePath) return []
  const canonical = canonicalFile(filePath)
  return [
    ...new Set(
      [...store.values()]
        .filter((entry) => entry.filePath === canonical && entry.pagePath)
        .map((entry) => entry.pagePath),
    ),
  ]
}

export function registerSourceAsset(store, key, source, { base = '/', filePath, pagePath, highlight } = {}) {
  const snapshot = { name: source.name, rawCode: source.rawCode, highlightCode: source.highlightCode }
  const json = JSON.stringify(snapshot)
  const id = createHash('sha256').update(json).digest('hex')
  const previous = store.get(key)
  store.set(
    key,
    previous?.id === id
      ? previous
      : {
          id,
          json,
          source: snapshot,
          filePath: filePath ? canonicalFile(filePath) : undefined,
          pagePath,
          highlight,
        },
  )
  return `${base}__demo-sources/${id}.json`
}

function resolveSourceJson(entry) {
  if (entry.highlight) {
    entry.json = JSON.stringify({ ...entry.source, highlightCode: entry.highlight() })
    entry.highlight = undefined
  }
  return entry.json
}

export function sourceAssetsPlugin(store, { base = '/' } = {}) {
  const ssrOutDirs = new Set()
  return {
    name: 'ds-demo-source-assets',
    configResolved(config) {
      const outDir = resolve(config.root ?? '', config.build?.outDir ?? '')
      if (config.build?.ssr) ssrOutDirs.add(outDir)
      else ssrOutDirs.delete(outDir)
    },
    configureServer(server) {
      server.middlewares.use(`${base}__demo-sources/`, (request, response) => {
        const id = request.url?.split('?')[0]?.match(/^\/?([a-f0-9]{64})\.json$/)?.[1]
        const source = id && [...store.values()].find((item) => item.id === id)
        if (!source) {
          response.statusCode = 404
          response.end()
          return
        }
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-cache')
        response.end(resolveSourceJson(source))
      })
    },
    generateBundle(options) {
      const envBuild = this?.environment?.config?.build
      const isSsr = envBuild
        ? Boolean(envBuild.ssr)
        : options?.dir
          ? ssrOutDirs.has(resolve(options.dir))
          : ssrOutDirs.has(resolve(''))
      if (isSsr) return
      const emitted = new Set()
      for (const entry of store.values()) {
        if (emitted.has(entry.id)) continue
        emitted.add(entry.id)
        this.emitFile({ type: 'asset', fileName: `__demo-sources/${entry.id}.json`, source: resolveSourceJson(entry) })
      }
    },
  }
}

function importTransform(autoImportPlugin) {
  const hook = [autoImportPlugin].flat().find((plugin) => plugin?.transform)?.transform
  const inject = typeof hook === 'function' ? hook : hook?.handler
  if (!inject) throw new TypeError('The example auto-import plugin needs a transform hook')
  return inject
}

export function createStandaloneDemoSource(autoImportPlugin) {
  const factory = typeof autoImportPlugin === 'function' ? autoImportPlugin : undefined
  const sharedTransform = factory ? undefined : importTransform(autoImportPlugin)
  return async (source, filename) => {
    const inject = sharedTransform ?? importTransform(factory())
    const { code } = transform(source, {
      transforms: ['typescript', 'jsx'],
      jsxRuntime: 'automatic',
      production: true,
      filePath: filename,
    })
    const result = await inject(code, filename)
    if (!result) return source
    const resolved = typeof result === 'string' ? result : result.code
    if (!resolved.endsWith(code)) {
      throw new Error('Example auto-imports must be prepended: ' + filename)
    }
    const imports = resolved.slice(0, resolved.length - code.length)
    return [...new Set(imports.split('\n'))].join('\n') + source
  }
}

export function standaloneDemoSources(
  readStandaloneSource,
  { extensions = ['.tsx', '.vue'], query = '?raw', allowedDirs = ['src', 'docs'] } = {},
) {
  let root
  const suffixes = extensions.map((ext) => ext + query)
  return {
    name: 'standalone-demo-sources',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
    },
    async load(id) {
      const matchedSuffix = suffixes.find((suffix) => id.endsWith(suffix))
      if (!matchedSuffix) return
      const filename = id.slice(0, -query.length)
      const [directory] = relative(root, filename).split(sep, 1)
      if (!allowedDirs.includes(directory)) return
      this.addWatchFile(filename)
      const source = await readStandaloneSource(readFileSync(filename, 'utf8'), filename)
      return 'export default ' + JSON.stringify(source)
    },
  }
}

function collectModules(node, imports, register) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'Identifier') register(node.name)
  if (node.type === 'CallExpression' && node.callee?.name === 'require') {
    const name = node.arguments[0]?.value
    if (typeof name === 'string') imports.add(name)
  }
  for (const child of Object.values(node)) collectModules(child, imports, register)
}

export function demoSourceModules(
  resolveComponent,
  {
    identifiers = [],
    runtimeImports = ['react', 'react/jsx-runtime', 'react-dom'],
    globPattern = '{src,docs}/**/*.{en-US,zh-CN}.tsx',
  } = {},
) {
  const registryId = 'virtual:demo-source-modules'
  let root
  return {
    name: 'demo-source-modules',
    configResolved(config) {
      root = config.root
    },
    resolveId(id) {
      if (id === registryId) return '\0' + id
    },
    load(id) {
      if (id !== '\0' + registryId) return
      const imports = new Set(runtimeImports)
      const bindings = new Map()
      function register(identifier) {
        if (bindings.has(identifier)) return
        const component = resolveComponent?.(identifier)
        if (!component) return
        bindings.set(identifier, component)
        imports.add(component.from)
        for (const style of component.sideEffects ?? []) imports.add(style)
      }
      for (const identifier of identifiers) register(identifier)
      for (const file of globSync(globPattern, { cwd: root })) {
        const path = resolve(root, file)
        this.addWatchFile(path)
        const source = readFileSync(path, 'utf8')
        const { code } = transform(source, {
          transforms: ['typescript', 'jsx', 'imports'],
          jsxRuntime: 'automatic',
          production: true,
        })
        collectModules(this.parse(code), imports, register)
      }
      const lines = []
      const entries = []
      const namespaces = new Map()
      for (const [i, name] of [...imports].sort().entries()) {
        const specifier = JSON.stringify(name)
        if (/\/style(?:\.css)?$/.test(name)) {
          lines.push('import ' + specifier)
          entries.push(specifier + ': {}')
        } else {
          namespaces.set(name, 'm' + i)
          lines.push('import * as m' + i + ' from ' + specifier)
          entries.push(specifier + ': m' + i)
        }
      }
      const globals = [...bindings].map(
        ([id, { from, name }]) => JSON.stringify(id) + ': ' + namespaces.get(from) + '[' + JSON.stringify(name) + ']',
      )
      entries.push('"virtual:demo-globals": {' + globals.join(',') + '}')
      return lines.join('\n') + '\nexport default {' + entries.join(',\n') + '}'
    },
  }
}

function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

/** Build static SEO metadata and semantic pre-rendered body HTML from a rendered Markdown page. */
export function renderStaticPageHtml(route, { siteTitle = '' } = {}) {
  const fm = route.frontmatter ?? {}
  const pageTitle = typeof route.title === 'string' && route.title.trim() ? route.title.trim() : ''
  const title =
    pageTitle && siteTitle && pageTitle !== siteTitle
      ? `${pageTitle} | ${siteTitle}`
      : pageTitle || siteTitle || ''
  const rawDescription =
    (typeof fm.description === 'string' && fm.description.trim()) ||
    (typeof fm.tagline === 'string' && fm.tagline.trim()) ||
    (typeof route.searchText === 'string' ? route.searchText.trim().slice(0, 160) : '')
  const description = rawDescription.replace(/\s+/g, ' ').trim()

  const parts = []
  if (fm.home) {
    const heroTitle = escapeHtmlAttr(fm.heroText || pageTitle || siteTitle)
    const tagline = fm.tagline ? `<p class="ds-hero-tagline">${escapeHtmlAttr(fm.tagline)}</p>` : ''
    const features = Array.isArray(fm.features)
      ? `<div class="ds-hero-features">${fm.features
          .map(
            (feat) =>
              `<div class="ds-hero-feature"><h3>${escapeHtmlAttr(feat?.title)}</h3><p>${escapeHtmlAttr(feat?.details)}</p></div>`,
          )
          .join('')}</div>`
      : ''
    parts.push(`<section class="ds-hero"><h1 class="ds-hero-title">${heroTitle}</h1>${tagline}${features}</section>`)
  }

  if (typeof route.html === 'string' && route.html.trim()) {
    const staticDoc = route.html
      .replace(/<DemoPreview\b[^>]*\btitle="([^"]*)"[^>]*>[\s\S]*?<\/DemoPreview>/g, '<div class="ds-ssr-demo" data-demo-title="$1"></div>')
      .replace(/<DemoPreview\b[^>]*>[\s\S]*?<\/DemoPreview>/g, '<div class="ds-ssr-demo"></div>')
      .replace(/<(?:DocsBadge|Badge)\b([^>]*)>/g, '<span class="ds-badge"$1>')
      .replace(/<\/(?:DocsBadge|Badge)>/g, '</span>')
      .replace(/<(?:DocsCard|VPCard)\b([^>]*)>/g, '<div class="ds-card"$1>')
      .replace(/<\/(?:DocsCard|VPCard)>/g, '</div>')
      .replace(/<\/?ClientOnly\b[^>]*>/g, '')
      .replace(/<[A-Z][A-Za-z0-9]*\b[^>]*\/>/g, '<div class="ds-ssr-widget"></div>')
    parts.push(`<article class="ds-md-doc">${staticDoc}</article>`)
  }

  const body = parts.length
    ? `<main id="main-content" class="ds-main ds-ssr-content">${parts.join('')}</main>`
    : ''

  return { title, description, body }
}

export function emitStaticRouteHtml(
  ctx,
  entryHtml,
  routes,
  { localize, base = '/', prerender = false, siteTitle = '', mountId = 'app' } = {},
) {
  const mountPattern = new RegExp(`(<div\\b[^>]*\\bid=["']${mountId}["'][^>]*>)\\s*(</div>)`, 'i')
  for (const route of routes) {
    const normalized = route.path.replace(/^\/+|\/+$/g, '')
    if (!normalized) continue
    const fileName = normalized.endsWith('.html') ? normalized : `${normalized}/index.html`
    const lang = route.lang || 'zh-CN'
    let html = entryHtml.replace(/<html\b[^>]*>/i, (tag) =>
      /\blang=/.test(tag) ? tag.replace(/\blang=["'][^"']*["']/i, `lang="${lang}"`) : tag.replace(/>$/, ` lang="${lang}">`),
    )
    if (base === './') {
      const depth = fileName.includes('/') ? fileName.split('/').length - 1 : 0
      const prefix = depth ? '../'.repeat(depth) : './'
      html = html.replace(/((?:src|href)=["'])\.\//g, `$1${prefix}`)
    }
    if (prerender) {
      const rendered =
        typeof prerender === 'function' ? prerender(route) : renderStaticPageHtml(route, { siteTitle })
      const meta = typeof rendered === 'string' ? { body: rendered } : (rendered ?? {})
      if (meta.title) {
        const titleTag = `<title>${escapeHtmlAttr(meta.title)}</title>`
        html = /<title>[\s\S]*?<\/title>/i.test(html)
          ? html.replace(/<title>[\s\S]*?<\/title>/i, () => titleTag)
          : html.replace(/<\/head>/i, () => `  ${titleTag}\n</head>`)
      }
      if (meta.description) {
        const descTag = `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
        html = /<meta\s+name=["']description["'][^>]*>/i.test(html)
          ? html.replace(/<meta\s+name=["']description["'][^>]*>/i, () => descTag)
          : html.replace(/<\/head>/i, () => `  ${descTag}\n</head>`)
      }
      if (meta.body) {
        html = html.replace(mountPattern, (_match, open, close) => `${open}${meta.body}${close}`)
      }
    }
    if (localize) html = localize(html, route)
    ctx.emitFile({ type: 'asset', fileName, source: html })
  }
}
