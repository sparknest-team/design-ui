import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compileValueExpression } from '../src/compiler.mjs'
import { fromSeed } from '../src/from-seed.mjs'

const studioDir = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(studioDir, '..')
const workspaceRoot = resolve(pkgRoot, '../../..')
const cedarUiPkg = resolve(workspaceRoot, 'cedar-design-web/packages/ui/package.json')
const less = createRequire(cedarUiPkg)('less')

const OVERVIEW_COMPONENTS = [
  'style/theme/css-variables.less',
  'hover/style/index.less',
  'button/style/index.less',
  'alert/style/index.less',
  'notice-bar/style/index.less',
  'message/style/index.less',
  'tag/style/index.less',
  'badge/style/index.less',
  'section/style/index.less',
  'field-decorator/style/index.less',
  'input/style/index.less',
  'select/style/index.less',
  'card/style/index.less',
  'dialog/style/index.less',
  'trigger/style/index.less',
  'popover/style/index.less',
  'popconfirm/style/index.less',
  'tooltip/style/index.less',
  'checkbox/style/index.less',
  'radio/style/index.less',
  'switch/style/index.less',
  'slider/style/index.less',
  'tabs/style/index.less',
  'pagination/style/index.less',
  'progress/style/index.less',
  'avatar/style/index.less',
  'divider/style/index.less',
  'table/style/index.less',
]

const CATEGORY_MAP = {
  general: ['button', 'split-button', 'fab', 'icon', 'typography', 'link', 'ripple', 'hover'],
  layout: ['space', 'divider', 'row', 'col', 'grid', 'paper', 'section', 'affix', 'safe-area', 'split', 'resize-box', 'scrollbar'],
  navigation: ['tabs', 'tab-bar', 'nav-menu', 'menu', 'breadcrumb', 'pagination', 'steps', 'anchor', 'page-header', 'back-top'],
  dataEntry: [
    'field-decorator', 'form', 'filter-form', 'input', 'textarea', 'input-number', 'input-tag', 'search',
    'select', 'auto-complete', 'cascader', 'tree-select', 'people-select', 'mention', 'checkbox', 'radio',
    'switch', 'slider', 'rate', 'date', 'date-range', 'time', 'time-range', 'picker', 'color-picker',
    'upload', 'verification-code', 'number-keyboard', 'signature', 'transfer',
  ],
  dataDisplay: [
    'card', 'collapse', 'table', 'list', 'cell', 'swipe-cell', 'descriptions', 'tag', 'badge', 'avatar',
    'image', 'carousel', 'calendar', 'timeline', 'tree', 'statistic', 'count-to', 'countdown', 'ellipsis',
    'empty', 'Watermark'.toLowerCase(), 'scheduler', 'map',
  ],
  feedback: [
    'alert', 'notice-bar', 'message', 'notification', 'dialog', 'drawer', 'popup', 'popover', 'popconfirm',
    'tooltip', 'action-sheet', 'floating-panel', 'progress', 'progress-group', 'skeleton', 'loading',
    'loading-bar', 'result', 'overlay', 'pull-refresh', 'infinite-scroll',
  ],
}

const COMP_TO_CATEGORY = {}
for (const [cat, list] of Object.entries(CATEGORY_MAP)) {
  for (const c of list) COMP_TO_CATEGORY[c] = cat
}

function classifyTokenGroup(tokenKey, dtcgType) {
  if (/radius|round/i.test(tokenKey)) return 'radius'
  if (/border|outline|stroke|divider|line-color|line-size|line-width/i.test(tokenKey)) return 'border'
  if (/shadow|backdrop|blur|elevation/i.test(tokenKey)) return 'shadow'
  if (
    dtcgType === 'color' ||
    /color|bg|background|fill|scrim|mask|ink|accent|tonal-mix|standard-bg-mix|standard-border-mix|opacity/i.test(tokenKey)
  ) {
    return 'color'
  }
  if (/font|line-height|letter|duration|easing|bezier|transition|animation|weight/i.test(tokenKey)) {
    return 'typography'
  }
  return 'spacing'
}

const cssCache = new Map()

function getSrcRoot(platform) {
  return resolve(
    workspaceRoot,
    platform === 'maple' ? 'maple-design-mobile/packages/ui/src' : 'cedar-design-web/packages/ui/src',
  )
}

async function compileLessFile(entry) {
  const { css } = await less.render(readFileSync(entry, 'utf8'), {
    filename: entry,
    javascriptEnabled: true,
  })
  return css
}

async function compileStudioCss(platform) {
  const cacheKey = `overview:${platform}`
  if (cssCache.has(cacheKey)) return cssCache.get(cacheKey)
  const srcRoot = getSrcRoot(platform)
  const chunks = []
  for (const rel of OVERVIEW_COMPONENTS) {
    const entry = resolve(srcRoot, rel)
    if (!existsSync(entry)) continue
    try {
      const css = await compileLessFile(entry)
      chunks.push(`/* ${rel} */\n${css}`)
    } catch (err) {
      chunks.push(`/* ERROR compiling ${rel}: ${err.message} */`)
    }
  }
  const joined = chunks.join('\n')
  cssCache.set(cacheKey, joined)
  return joined
}

async function compileSingleComponentCss(platform, component) {
  if (!/^[a-z0-9-]+$/.test(component)) return '/* Invalid component id */'
  const cacheKey = `comp:${platform}:${component}`
  if (cssCache.has(cacheKey)) return cssCache.get(cacheKey)

  const srcRoot = getSrcRoot(platform)
  const chunks = []
  if (['popover', 'tooltip', 'popconfirm'].includes(component)) {
    const triggerEntry = resolve(srcRoot, 'trigger/style/index.less')
    if (existsSync(triggerEntry)) {
      try {
        const css = await compileLessFile(triggerEntry)
        chunks.push(`/* trigger */\n${css}`)
      } catch (err) {
        chunks.push(`/* ERROR compiling trigger: ${err.message} */`)
      }
    }
  }
  const candidates = [
    resolve(srcRoot, component, 'style/index.less'),
    resolve(srcRoot, component, 'style/token.less'),
  ]
  for (const entry of candidates) {
    if (existsSync(entry)) {
      try {
        const css = await compileLessFile(entry)
        chunks.push(`/* ${component} */\n${css}`)
        break
      } catch (err) {
        chunks.push(`/* ERROR compiling ${component}: ${err.message} */`)
      }
    }
  }
  const out = chunks.join('\n')
  cssCache.set(cacheKey, out)
  return out
}

function getPresets(prefix) {
  return {
    defaultLight: {},
    firefly: fromSeed(
      {
        primary: '#eaff68',
        accent: '#816ce0',
        surface: '#ffffff',
        content: '#17224b',
        radius: 'pill',
        mode: 'light',
      },
      { prefix },
    ),
    linearDark: fromSeed(
      {
        primary: '#5e6ad2',
        accent: '#7a85e8',
        surface: '#0f1014',
        content: '#f4f5f8',
        radius: 'md',
        shadow: 'none',
        mode: 'dark',
      },
      { prefix },
    ),
    neoBrutal: fromSeed(
      {
        primary: '#ff5c00',
        accent: '#111111',
        surface: '#fffdf7',
        content: '#111111',
        radius: 'none',
        borderWidth: '2px',
        shadow: 'brutal',
        mode: 'light',
      },
      { prefix },
    ),
    glassLight: fromSeed(
      {
        primary: '#2563eb',
        accent: '#7c3aed',
        surface: '#f5f8ff',
        content: '#0f172a',
        radius: 'lg',
        shadow: 'soft',
        backdropBlur: 'md',
        mode: 'light',
      },
      { prefix },
    ),
    glassDark: fromSeed(
      {
        primary: '#38bdf8',
        accent: '#a78bfa',
        surface: '#0b1120',
        content: '#f1f5f9',
        radius: 'lg',
        shadow: 'soft',
        backdropBlur: 'lg',
        mode: 'dark',
      },
      { prefix },
    ),
    warmLuxury: fromSeed(
      {
        primary: '#9a6b32',
        accent: '#7c4d1e',
        surface: '#faf7f2',
        content: '#261c14',
        radius: 'sm',
        shadow: 'soft',
        density: 'comfortable',
        mode: 'light',
      },
      { prefix },
    ),
    emeraldEnterprise: fromSeed(
      {
        primary: '#059669',
        accent: '#047857',
        surface: '#ffffff',
        content: '#111827',
        radius: 'md',
        shadow: 'crisp',
        density: 'compact',
        mode: 'light',
      },
      { prefix },
    ),
  }
}

function buildCatalog(platform) {
  const prefix = platform === 'maple' ? 'mp' : 'c'
  const archSchema = JSON.parse(readFileSync(resolve(pkgRoot, 'schema/anatomy-archetypes.json'), 'utf8'))
  const compToArch = {}
  for (const [archName, info] of Object.entries(archSchema.archetypes)) {
    for (const c of info.components) compToArch[c] = archName
  }

  const sys02 = JSON.parse(readFileSync(resolve(pkgRoot, 'tokens/02-system.json'), 'utf8')).sys ?? {}
  const sys03 = JSON.parse(readFileSync(resolve(pkgRoot, 'tokens/03-archetype.json'), 'utf8')).sys ?? {}

  const systemTokens = []
  for (const [sourceFile, obj] of [
    ['02-system.json', sys02],
    ['03-archetype.json', sys03],
  ]) {
    for (const [key, node] of Object.entries(obj)) {
      if (key.startsWith('$') || !node || typeof node !== 'object' || !('$value' in node)) continue
      const ext = node.$extensions?.sparknest ?? {}
      const rawLight = ext[platform] ?? node.$value
      const rawDark = ext.dark ?? null
      systemTokens.push({
        key,
        cssVar: `--${prefix}-sys-${key}`,
        type: node.$type ?? 'string',
        group: classifyTokenGroup(key, node.$type),
        sourceFile,
        dtcgLight: String(rawLight),
        dtcgDark: rawDark !== null ? String(rawDark) : null,
        cssLight: compileValueExpression(String(rawLight), prefix),
        cssDark: rawDark !== null ? compileValueExpression(String(rawDark), prefix) : null,
        inheritsSystem: /^\{(?:sys|ref)\./.test(String(rawLight)),
      })
    }
  }
  systemTokens.sort((a, b) => a.key.localeCompare(b.key))

  const compDir = resolve(pkgRoot, 'tokens/04-components')
  const cedarSrc = getSrcRoot('cedar')
  const mapleSrc = getSrcRoot('maple')
  const components = []

  for (const file of readdirSync(compDir).filter((f) => f.endsWith('.json')).sort()) {
    const id = file.replace(/\.json$/, '')
    const doc = JSON.parse(readFileSync(resolve(compDir, file), 'utf8'))
    const compNode = doc.comp?.[id] ?? {}
    const intNode = doc.internal?.[id] ?? {}
    const meta = compNode.$extensions?.sparknest ?? {}
    const namespace = meta.namespace !== undefined ? meta.namespace : id

    const hasCedar = existsSync(resolve(cedarSrc, id))
    const hasMaple = existsSync(resolve(mapleSrc, id))
    const platforms = meta.platforms ?? [
      ...(hasCedar ? ['cedar'] : []),
      ...(hasMaple ? ['maple'] : []),
    ]
    const effectivePlatforms = platforms.length ? platforms : ['cedar', 'maple']

    const tokens = []
    for (const [visibility, bucket] of [
      ['public', compNode],
      ['internal', intNode],
    ]) {
      for (const [tKey, tNode] of Object.entries(bucket)) {
        if (tKey.startsWith('$') || !tNode || typeof tNode !== 'object' || !('$value' in tNode)) continue
        const tPlatforms = tNode.$extensions?.['com.sparknest.platforms'] ?? tNode.$extensions?.sparknest?.platforms
        if (tPlatforms && !tPlatforms.includes(platform)) continue
        const tExt = tNode.$extensions?.sparknest ?? {}
        const rawLight = tExt[platform] ?? tNode.$value
        const rawDark = tExt.dark ?? null
        const varBody = namespace ? `${namespace}-${tKey}` : tKey
        const cssVar = visibility === 'internal' ? `--${prefix}-internal-${varBody}` : `--${prefix}-${varBody}`
        tokens.push({
          key: tKey,
          cssVar,
          visibility,
          type: tNode.$type ?? 'string',
          group: classifyTokenGroup(tKey, tNode.$type),
          dtcgLight: String(rawLight),
          dtcgDark: rawDark !== null ? String(rawDark) : null,
          cssLight: compileValueExpression(String(rawLight), prefix),
          cssDark: rawDark !== null ? compileValueExpression(String(rawDark), prefix) : null,
          inheritsSystem: /^\{(?:sys|ref)\./.test(String(rawLight)),
        })
      }
    }

    components.push({
      id,
      category: COMP_TO_CATEGORY[id] ?? 'dataDisplay',
      archetype: compToArch[id] ?? 'flow',
      platforms: effectivePlatforms,
      supportedOnCurrentPlatform: effectivePlatforms.includes(platform),
      publicCount: tokens.filter((t) => t.visibility === 'public').length,
      internalCount: tokens.filter((t) => t.visibility === 'internal').length,
      hasRadius: tokens.some((t) => t.group === 'radius'),
      hasBorder: tokens.some((t) => t.group === 'border'),
      hasShadow: tokens.some((t) => t.group === 'shadow'),
      tokens,
    })
  }

  return {
    platform,
    prefix,
    archetypes: archSchema.archetypes,
    systemTokens,
    components,
    presets: getPresets(prefix),
  }
}

async function readJsonBody(req) {
  const chunks = []
  for await (const c of req) chunks.push(c)
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
}

export function createStudioServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')

    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      res.end(readFileSync(resolve(studioDir, 'index.html'), 'utf8'))
      return
    }

    const vendorFiles = {
      '/vendor/vue.js': [
        resolve(workspaceRoot, 'cedar-design-web/packages/ui/node_modules/vue/dist/vue.global.prod.js'),
        'application/javascript; charset=utf-8',
      ],
      '/vendor/cedar.js': [
        resolve(workspaceRoot, 'cedar-design-web/packages/ui/umd/cedar.js'),
        'application/javascript; charset=utf-8',
      ],
      '/vendor/maple.js': [
        resolve(workspaceRoot, 'maple-design-mobile/packages/ui/umd/maple.js'),
        'application/javascript; charset=utf-8',
      ],
      '/vendor/cedar-umd.css': [
        resolve(workspaceRoot, 'cedar-design-web/packages/ui/umd/cedar.css'),
        'text/css; charset=utf-8',
      ],
      '/vendor/maple-umd.css': [
        resolve(workspaceRoot, 'maple-design-mobile/packages/ui/umd/maple.css'),
        'text/css; charset=utf-8',
      ],
    }
    if (req.method === 'GET' && vendorFiles[url.pathname]) {
      const [filePath, mime] = vendorFiles[url.pathname]
      if (existsSync(filePath)) {
        res.writeHead(200, { 'content-type': mime })
        res.end(readFileSync(filePath))
        return
      }
    }

    if (req.method === 'GET' && url.pathname === '/api/compiled-css') {
      const platform = url.searchParams.get('platform') === 'maple' ? 'maple' : 'cedar'
      const css = await compileStudioCss(platform)
      res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' })
      res.end(css)
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/component-css') {
      const platform = url.searchParams.get('platform') === 'maple' ? 'maple' : 'cedar'
      const component = url.searchParams.get('component') ?? ''
      const css = await compileSingleComponentCss(platform, component)
      res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' })
      res.end(css)
      return
    }

    if (req.method === 'GET' && (url.pathname === '/api/catalog' || url.pathname === '/api/state')) {
      const platform = url.searchParams.get('platform') === 'maple' ? 'maple' : 'cedar'
      const catalog = buildCatalog(platform)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(catalog))
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/from-seed') {
      const body = await readJsonBody(req)
      try {
        const vars = fromSeed(body.seed ?? {}, { prefix: body.prefix ?? 'c' })
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ vars }))
      } catch (err) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: err.message }))
      }
      return
    }

    if (req.method === 'POST' && (url.pathname === '/api/save-dtcg' || url.pathname === '/api/save-recipe')) {
      const body = await readJsonBody(req)
      const sys02Path = resolve(pkgRoot, 'tokens/02-system.json')
      const sys03Path = resolve(pkgRoot, 'tokens/03-archetype.json')
      const sys02 = JSON.parse(readFileSync(sys02Path, 'utf8'))
      const sys03 = JSON.parse(readFileSync(sys03Path, 'utf8'))

      const applySysUpdate = (key, entry) => {
        const target = sys02.sys?.[key] ? sys02.sys[key] : sys03.sys?.[key] ? sys03.sys[key] : null
        if (!target) return
        if (entry.light !== undefined) target.$value = String(entry.light)
        if (entry.dark !== undefined) {
          target.$extensions ??= { sparknest: {} }
          target.$extensions.sparknest ??= {}
          target.$extensions.sparknest.dark = String(entry.dark)
        }
      }

      // Support both legacy { updates } and structured { systemUpdates, componentUpdates }
      for (const [k, v] of Object.entries(body.updates ?? {})) applySysUpdate(k, v)
      for (const [k, v] of Object.entries(body.systemUpdates ?? {})) applySysUpdate(k, v)

      writeFileSync(sys02Path, JSON.stringify(sys02, null, 2) + '\n', 'utf8')
      writeFileSync(sys03Path, JSON.stringify(sys03, null, 2) + '\n', 'utf8')

      // Save per-component DTCG updates: { [compId]: { [tokenKey]: { light?, dark? } } }
      for (const [compId, tokenMap] of Object.entries(body.componentUpdates ?? {})) {
        if (!/^[a-z0-9-]+$/.test(compId)) continue
        const compPath = resolve(pkgRoot, 'tokens/04-components', `${compId}.json`)
        if (!existsSync(compPath)) continue
        const compDoc = JSON.parse(readFileSync(compPath, 'utf8'))
        const bucket = compDoc.comp?.[compId]
        if (!bucket) continue
        for (const [tKey, entry] of Object.entries(tokenMap)) {
          if (!bucket[tKey]) continue
          if (entry.light !== undefined) bucket[tKey].$value = String(entry.light)
          if (entry.dark !== undefined) {
            bucket[tKey].$extensions ??= {}
            bucket[tKey].$extensions.sparknest ??= {}
            bucket[tKey].$extensions.sparknest.dark = String(entry.dark)
          }
        }
        writeFileSync(compPath, JSON.stringify(compDoc, null, 2) + '\n', 'utf8')
      }

      cssCache.clear()
      execFileSync(process.execPath, [resolve(pkgRoot, 'bin/design-tokens.mjs'), 'build'], {
        stdio: 'inherit',
      })
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true }))
      return
    }

    res.writeHead(404)
    res.end('Not found')
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4321)
  const server = createStudioServer()
  server.listen(port, '127.0.0.1', () => {
    console.log(`Token Matrix Studio running at http://127.0.0.1:${port}`)
  })
}
