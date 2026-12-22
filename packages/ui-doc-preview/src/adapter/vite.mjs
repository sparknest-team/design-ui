import { existsSync, globSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { extname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { escapeHtml } from '../core/highlight.mjs'
import { expandGroupedDemoMarkdown, hashDigest, parseFrontmatter, renderMarkdownDocument } from '../core/markdown.mjs'
import {
  clearPageSources,
  createSourceAssetsStore,
  createStandaloneDemoSource,
  demoSourceModules,
  emitStaticRouteHtml,
  getSourcePages,
  registerSourceAsset,
  renderStaticPageHtml,
  sourceAssetsPlugin,
  standaloneDemoSources,
} from '../core/vite-docs.mjs'

export { expandGroupedDemoMarkdown, renderMarkdownDocument, renderStaticPageHtml }
export { createStandaloneDemoSource, demoSourceModules, standaloneDemoSources }

const VIRTUAL_SITE = 'virtual:docs-site'
const VIRTUAL_IFRAMES = 'virtual:docs-iframes'
const PAGE_PREFIX = '/@ds-page/'
const PAGE_SUFFIX = '.vue'
const LOCAL_PKG_MARKER = '/__ds_local_pkg__/'
const ALLOWED_LOCAL_PKG_SLOTS = new Set(['ui', 'icons', 'shared', 'use'])

function pickEsmExportTarget(value) {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    for (const key of ['import', 'module', 'browser', 'default']) {
      if (key in value) {
        const hit = pickEsmExportTarget(value[key])
        if (hit) return hit
      }
    }
  }
  return undefined
}

function resolveSubpathFromPackageJson(pkgJson, subpath) {
  const exportsField = pkgJson?.exports
  const exportKey = subpath ? `./${subpath}` : '.'
  if (exportsField && typeof exportsField === 'object') {
    if (Object.prototype.hasOwnProperty.call(exportsField, exportKey)) {
      const hit = pickEsmExportTarget(exportsField[exportKey])
      if (hit) return hit
    }
    for (const [pattern, entry] of Object.entries(exportsField)) {
      const starIdx = pattern.indexOf('*')
      if (starIdx === -1) continue
      const pre = pattern.slice(0, starIdx)
      const post = pattern.slice(starIdx + 1)
      if (exportKey.startsWith(pre) && exportKey.endsWith(post) && exportKey.length >= pre.length + post.length) {
        const captured = exportKey.slice(pre.length, exportKey.length - post.length)
        const hit = pickEsmExportTarget(entry)
        if (hit) return hit.replaceAll('*', captured)
      }
    }
  }
  if (!subpath && typeof pkgJson?.module === 'string') {
    return pkgJson.module.startsWith('.') ? pkgJson.module : `./${pkgJson.module}`
  }
  return undefined
}

function localPkgMimeType(filePath) {
  switch (extname(filePath).toLowerCase()) {
    case '.js':
    case '.mjs':
      return 'application/javascript; charset=utf-8'
    case '.css':
      return 'text/css; charset=utf-8'
    case '.json':
    case '.map':
      return 'application/json; charset=utf-8'
    case '.svg':
      return 'image/svg+xml'
    default:
      return 'application/octet-stream'
  }
}

function createLocalPackagesMiddleware(getRootDir) {
  return (req, res, next) => {
    const rawUrl = req.url?.split('?')[0] ?? ''
    const idx = rawUrl.indexOf(LOCAL_PKG_MARKER)
    if (idx === -1) return next()
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      res.end()
      return
    }
    const prefix = rawUrl.slice(0, idx)
    const tail = decodeURIComponent(rawUrl.slice(idx + LOCAL_PKG_MARKER.length))
    if (tail === 'ping') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end('{"ok":true}')
      return
    }
    const slash = tail.indexOf('/')
    const slot = slash === -1 ? tail : tail.slice(0, slash)
    const subpath = slash === -1 ? '' : tail.slice(slash + 1).replace(/^\/+/, '')
    if (!ALLOWED_LOCAL_PKG_SLOTS.has(slot)) {
      res.statusCode = 404
      res.end()
      return
    }
    const baseRoot = getRootDir()
    let pkgDir = resolve(baseRoot, '..', slot)
    if (
      !existsSync(resolve(pkgDir, 'package.json')) &&
      slot === 'ui' &&
      existsSync(resolve(baseRoot, 'package.json'))
    ) {
      pkgDir = resolve(baseRoot)
    }
    if (subpath) {
      const candidate = resolve(pkgDir, subpath)
      if (candidate.startsWith(pkgDir + sep) && existsSync(candidate) && statSync(candidate).isFile()) {
        res.setHeader('Content-Type', localPkgMimeType(candidate))
        res.setHeader('Cache-Control', 'no-cache')
        res.end(readFileSync(candidate))
        return
      }
    }
    const pkgJsonPath = resolve(pkgDir, 'package.json')
    if (existsSync(pkgJsonPath)) {
      try {
        const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf8'))
        const relTarget = resolveSubpathFromPackageJson(pkgJson, subpath)
        if (relTarget) {
          const targetFile = resolve(pkgDir, relTarget)
          if (targetFile.startsWith(pkgDir + sep) && existsSync(targetFile) && statSync(targetFile).isFile()) {
            const normalizedRel = relative(pkgDir, targetFile).split(sep).join('/')
            res.statusCode = 302
            res.setHeader('Location', `${prefix}${LOCAL_PKG_MARKER}${slot}/${normalizedRel}`)
            res.end()
            return
          }
        }
      } catch {
        // Fall through to 404
      }
    }
    res.statusCode = 404
    res.end()
  }
}

function canonical(filePath) {
  try {
    return realpathSync(filePath)
  } catch {
    return resolve(filePath)
  }
}

export function vueMarkdownDocs(options = {}) {
  const {
    docsDir = 'docs',
    pagePatterns = ['**/*.md'],
    ignorePatterns = [],
    base = '/',
    demoTag = 'demo',
    demoConfig = {},
    resolvePage,
    extraPages,
    normalizeLink,
    transformRawCode,
    components = {},
    previewPackage = '@sparknest/ui-doc-preview-vue',
    emitIframeHtml = true,
    emitStaticHtml = true,
    prerender = true,
    siteTitle = '',
    preprocessMarkdown,
    showSourceFilePath = false,
  } = options

  const sourceStore = createSourceAssetsStore()
  const assetsPlugin = sourceAssetsPlugin(sourceStore, { base })

  let rootDir = process.cwd()
  let docsRoot = resolve(rootDir, docsDir)
  let isBuild = false
  let definedPlayground
  let pages = []
  let pageByVirtualId = new Map()
  let virtualIdByFile = new Map()
  let iframeEntries = new Map()

  function refreshPages() {
    const discovered = []
    const files = new Set()
    const ignoredPrefixes = ['site/', '.vuepress/', 'node_modules/', 'public/llms/']
    for (const item of ignorePatterns) {
      const clean = String(item)
        .replace(/^\*\*\//, '')
        .replace(/\*+$/, '')
      if (clean) ignoredPrefixes.push(clean)
    }
    const isIgnoredRel = (rel) => {
      const norm = rel.replaceAll('\\', '/').replace(/^\.\//, '')
      return (
        norm.includes('/.vuepress/') ||
        norm.includes('/node_modules/') ||
        norm.includes('/public/llms/') ||
        ignoredPrefixes.some((prefix) => norm === prefix.replace(/\/$/, '') || norm.startsWith(prefix))
      )
    }
    for (const pattern of pagePatterns) {
      for (const rel of globSync(pattern, { cwd: docsRoot })) {
        if (!isIgnoredRel(rel)) files.add(resolve(docsRoot, rel))
      }
    }

    for (const filePath of [...files].sort()) {
      const raw = readFileSync(filePath, 'utf8')
      const parsed = parseFrontmatter(raw)
      const resolved = resolvePage ? resolvePage(filePath, raw, parsed) : undefined
      if (resolved === null) continue
      const pagePath =
        resolved?.path ??
        '/' +
          filePath
            .slice(docsRoot.length + 1)
            .replace(/\\/g, '/')
            .replace(/\.md$/, '.html')
      const lang = resolved?.lang ?? parsed.frontmatter.lang ?? (/^\/en(?:-US)?\//.test(pagePath) ? 'en-US' : 'zh-CN')
      discovered.push({
        filePath,
        path: pagePath,
        lang,
        content: resolved?.content ?? raw,
        frontmatter:
          resolved?.frontmatter ??
          (resolved?.content !== undefined ? parseFrontmatter(resolved.content).frontmatter : parsed.frontmatter),
      })
    }

    if (extraPages) {
      const extras = extraPages(discovered)
      if (Array.isArray(extras)) {
        for (const extra of extras) {
          if (extra && !discovered.some((p) => p.path === extra.path)) {
            discovered.push(extra)
          }
        }
      }
    }

    const nextById = new Map()
    const nextByFile = new Map()
    const nextIframes = new Map()
    const rendered = []

    for (let i = 0; i < discovered.length; i++) {
      const item = discovered[i]
      const virtualId = `${PAGE_PREFIX}${i}${PAGE_SUFFIX}`
      const sourcePath = item.filePath ?? resolve(docsRoot, `virtual-${i}.md`)
      clearPageSources(sourceStore, sourcePath)
      const rawSource = item.content ?? readFileSync(sourcePath, 'utf8')
      const source = preprocessMarkdown ? preprocessMarkdown(rawSource, sourcePath, item) : rawSource
      let pageDemoIdx = 0
      const doc = renderMarkdownDocument({
        source,
        filePath: sourcePath,
        root: rootDir,
        base,
        isBuild,
        isDev: !isBuild,
        demoTag,
        demoConfig,
        transformRawCode,
        normalizeLink,
        onRegisterSource: (key, source, meta) => registerSourceAsset(sourceStore, key, source, { ...meta, base }),
        renderPreviewNode: ({ dep, props, iframeSrc, titleHtml, descHtml, sources }) => {
          const idx = (dep._sourceIdx = pageDemoIdx++)
          if (dep.isGenerateIframe && !nextIframes.has(dep.compHash)) {
            nextIframes.set(dep.compHash, virtualId)
          }
          const srcPropName = `demoSources_${dep.compHash}_${idx}`
          const descConstName = descHtml ? `demoDesc_${dep.compHash}_${idx}` : ''
          dep._srcConst = srcPropName
          dep._sources = sources
          dep._descConst = descConstName
          dep._descHtml = descHtml
          const titleSlugAttr = titleHtml?.match(/id="([^"]+)"/)?.[1] ?? (props.title ? hashDigest(props.title) : '')
          const attrString = [
            `id="${escapeHtml(dep.compHash)}"`,
            props.direction ? `direction="${escapeHtml(props.direction)}"` : '',
            props.iframe !== undefined ? `:iframe="${escapeHtml(JSON.stringify(props.iframe))}"` : '',
            `iframe-src="${escapeHtml(iframeSrc)}"`,
            props.transform ? 'transform' : '',
            props.debug || props['data-debug'] ? 'debug' : '',
            props.title ? `title="${escapeHtml(props.title)}"` : '',
            titleSlugAttr ? `title-slug="${escapeHtml(titleSlugAttr)}"` : '',
            descConstName ? `:desc-html="${descConstName}"` : '',
          ]
            .filter(Boolean)
            .join(' ')
          const hideActionsValue =
            typeof props.hideActions === 'string' ? props.hideActions : JSON.stringify(props.hideActions)
          const sourceAttrs = [
            `id="${escapeHtml(dep.compHash)}"`,
            props.iframe !== undefined ? `:iframe="${escapeHtml(JSON.stringify(props.iframe))}"` : '',
            `iframe-src="${escapeHtml(iframeSrc)}"`,
            props.defaultShowCode ? 'default-show-code' : '',
            props.hideActions ? `hide-actions="${escapeHtml(hideActionsValue)}"` : '',
            !isBuild && showSourceFilePath ? `file-path="${escapeHtml(dep.compPath)}"` : '',
            props.hideAllActions ? 'hide-all-actions' : '',
            `:sources="${srcPropName}"`,
          ]
            .filter(Boolean)
            .join(' ')
          return `<DemoPreview ${attrString}><template #demo><${dep.compName} /></template><DemoSource ${sourceAttrs} /></DemoPreview>`
        },
      })

      const pageMeta = {
        virtualId,
        filePath: item.filePath,
        path: item.path,
        lang: item.lang,
        title: doc.title,
        frontmatter: { ...doc.frontmatter, ...(item.frontmatter ?? {}) },
        headers: doc.headers,
        searchText: doc.searchText,
        deps: doc.deps,
        html: doc.html,
      }
      rendered.push(pageMeta)
      nextById.set(virtualId, pageMeta)
      if (item.filePath) {
        const canon = canonical(item.filePath)
        const list = nextByFile.get(canon) ?? []
        list.push(virtualId)
        nextByFile.set(canon, list)
      }
    }

    pages = rendered
    pageByVirtualId = nextById
    virtualIdByFile = nextByFile
    iframeEntries = nextIframes
  }

  function buildPageSfc(page) {
    const safeHtml = page.html
      .replace(/<(pre|code)(?=[\s>])/g, '<$1 v-pre')
      .replace(/<Badge\b/g, '<DocsBadge')
      .replace(/<\/Badge>/g, '</DocsBadge>')
      .replace(/<VPCard\b/g, '<DocsCard')
      .replace(/<\/VPCard>/g, '</DocsCard>')
      .replace(/<\/?ClientOnly\b[^>]*>/g, '')

    const setupImports = [
      `import { DemoPreview, DemoSource, DocsBadge, DocsCard } from ${JSON.stringify(previewPackage)}`,
    ]
    for (const [name, sourcePath] of Object.entries(components)) {
      if (new RegExp(`<${name}(?:\\b|/)`).test(safeHtml)) {
        setupImports.push(`import ${name} from ${JSON.stringify(sourcePath)}`)
      }
    }
    const demoImports = []
    const demoExportEntries = []
    const seenComponents = new Set()
    const constDecls = []
    const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c')
    for (const dep of page.deps) {
      if (!seenComponents.has(dep.compName)) {
        seenComponents.add(dep.compName)
        demoImports.push(`import ${dep.compName} from ${JSON.stringify(dep.compPath)}`)
        demoExportEntries.push(`${JSON.stringify(dep.compHash)}: ${dep.compName}`)
      }
      if (dep._srcConst && dep._sources) {
        constDecls.push(`const ${dep._srcConst} = ${safeJson(dep._sources)}`)
      }
      if (dep._descConst && dep._descHtml) {
        constDecls.push(`const ${dep._descConst} = ${safeJson(dep._descHtml)}`)
      }
    }

    const demoRegistryScript = demoImports.length
      ? `<script lang="ts">\n${demoImports.join('\n')}\nexport const __demos: Record<string, unknown> = {\n  ${demoExportEntries.join(',\n  ')}\n}\n</script>\n\n`
      : ''

    return `<template>
  <div class="ds-md-doc">${safeHtml}</div>
</template>

${demoRegistryScript}<script setup lang="ts">
${setupImports.join('\n')}
${constDecls.join('\n')}
</script>
`
  }

  function buildSearchIndexJson() {
    return JSON.stringify(
      pages.map(({ path, title, lang, searchText }) => ({
        path,
        title,
        lang,
        excerpt: searchText || '',
      })),
    )
  }

  return [
    assetsPlugin,
    {
      name: 'ds-vue-preview-fs-allow',
      configResolved(config) {
        if (!import.meta.url.startsWith('file:')) return
        const allow = config.server?.fs?.allow
        if (!Array.isArray(allow)) return
        const pkgRoot = resolve(fileURLToPath(import.meta.url), '../../..')
        if (!allow.includes(pkgRoot)) allow.push(pkgRoot)
        const repoRoot = resolve(pkgRoot, '../..')
        if (existsSync(resolve(repoRoot, 'pnpm-workspace.yaml')) && !allow.includes(repoRoot)) {
          allow.push(repoRoot)
        }
      },
      configureServer(server) {
        server.middlewares.use(createLocalPackagesMiddleware(() => rootDir))
      },
    },
    {
      name: 'ds-vue-markdown-docs',
      enforce: 'pre',
      configResolved(config) {
        rootDir = config.root
        docsRoot = resolve(rootDir, docsDir)
        isBuild = config.command === 'build'
        definedPlayground = config.define?.__DEMO_PLAYGROUND__
        refreshPages()
      },
      transformIndexHtml() {
        if (isBuild || !definedPlayground) return
        const serialized = typeof definedPlayground === 'string' ? definedPlayground : JSON.stringify(definedPlayground)
        return [
          {
            tag: 'script',
            children: `globalThis.__DEMO_PLAYGROUND__ = ${serialized.replace(/</g, '\\u003c')};`,
            injectTo: 'head-prepend',
          },
        ]
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url?.split('?')[0]
          if (url !== `${base}__docs-search.json` && url !== '/__docs-search.json') return next()
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-cache')
          res.end(buildSearchIndexJson())
        })
        if (emitIframeHtml) {
          server.middlewares.use(async (req, res, next) => {
            const url = req.url?.split('?')[0]
            if (url !== `${base}-iframe.html` && url !== '/-iframe.html') return next()
            const indexPath = resolve(rootDir, 'index.html')
            if (!existsSync(indexPath)) return next()
            const rawHtml = readFileSync(indexPath, 'utf8')
            const transformed = await server.transformIndexHtml(req.url, rawHtml)
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(transformed)
          })
        }
      },
      resolveId(id, importer) {
        if (id === VIRTUAL_SITE) return '\0' + VIRTUAL_SITE
        if (id === VIRTUAL_IFRAMES) return '\0' + VIRTUAL_IFRAMES
        if (id.startsWith(PAGE_PREFIX)) return id
        if (importer && id.startsWith('.')) {
          const pageMatch = importer.match(/(\/@ds-page\/\d+\.vue)(?:$|\?)/)
          if (pageMatch) {
            const ownerPage = pageByVirtualId.get(pageMatch[1])
            if (ownerPage?.filePath) {
              return this.resolve(id, ownerPage.filePath, { skipSelf: true })
            }
          }
        }
      },
      load(id) {
        if (id === '\0' + VIRTUAL_SITE) {
          const metaList = pages.map(({ path, lang, title, frontmatter, headers }) => ({
            path,
            lang,
            title,
            frontmatter,
            headers,
          }))
          const loaderEntries = pages.map(
            (page) => `${JSON.stringify(page.path)}: () => import(${JSON.stringify(page.virtualId)})`,
          )
          return `export const pages = ${JSON.stringify(metaList)};\nexport const searchIndexUrl = ${JSON.stringify(`${base}__docs-search.json`)};\nexport const loaders = {\n${loaderEntries.join(',\n')}\n};\n`
        }
        if (id === '\0' + VIRTUAL_IFRAMES) {
          const entries = [...iframeEntries.entries()].map(
            ([compHash, ownerVirtualId]) =>
              `${JSON.stringify(compHash)}: () => import(${JSON.stringify(ownerVirtualId)}).then((m) => ({ default: m.__demos?.[${JSON.stringify(compHash)}] }))`,
          )
          return `export const iframeLoaders = {\n${entries.join(',\n')}\n};\n`
        }
        if (id.startsWith(PAGE_PREFIX)) {
          const page = pageByVirtualId.get(id)
          if (!page) return
          if (page.filePath) this.addWatchFile(page.filePath)
          for (const dep of page.deps) this.addWatchFile(dep.compPath)
          return buildPageSfc(page)
        }
      },
      handleHotUpdate(ctx) {
        const canon = canonical(ctx.file)
        const affectedPageIds = new Set(virtualIdByFile.get(canon) ?? [])
        for (const page of pages) {
          if (page.deps.some((d) => canonical(d.compPath) === canon)) {
            affectedPageIds.add(page.virtualId)
          }
        }
        for (const pagePath of getSourcePages(sourceStore, ctx.file)) {
          for (const id of virtualIdByFile.get(canonical(pagePath)) ?? []) affectedPageIds.add(id)
        }
        if (!affectedPageIds.size && !ctx.file.endsWith('.md')) return
        refreshPages()
        const modules = [...ctx.modules]
        for (const virtualId of affectedPageIds) {
          const mod = ctx.server.moduleGraph.getModuleById(virtualId)
          if (mod) {
            ctx.server.moduleGraph.invalidateModule(mod)
            modules.push(mod)
          }
        }
        for (const id of ['\0' + VIRTUAL_SITE, '\0' + VIRTUAL_IFRAMES]) {
          const mod = ctx.server.moduleGraph.getModuleById(id)
          if (mod) {
            ctx.server.moduleGraph.invalidateModule(mod)
            modules.push(mod)
          }
        }
        return modules
      },
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          this.emitFile({ type: 'asset', fileName: '__docs-search.json', source: buildSearchIndexJson() })
          const indexHtml = bundle['index.html']
          if (indexHtml?.type !== 'asset' || typeof indexHtml.source !== 'string') return
          if (emitIframeHtml) {
            this.emitFile({ type: 'asset', fileName: '-iframe.html', source: indexHtml.source })
          }
          if (emitStaticHtml) {
            emitStaticRouteHtml(this, indexHtml.source, pages, { base, prerender, siteTitle })
          }
        },
      },
    },
  ]
}
