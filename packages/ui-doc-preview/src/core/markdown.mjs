import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, extname, relative, resolve, sep } from 'node:path'
import MarkdownIt from 'markdown-it'
import { parser as parseHtml } from 'posthtml-parser'
import { render as renderHtml } from 'posthtml-render'
import { parse as parseYaml } from 'yaml'
import { escapeHtml, highlightCode, renderInlineMarkdown } from './highlight.mjs'

const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.json', '.vue']

export function slugifyHeading(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section'
}

export function hashDigest(value) {
  return createHash('sha256').update(String(value)).digest('hex').slice(0, 12)
}

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---\n*/.exec(normalized)
  if (!match) return { frontmatter: {}, body: normalized }
  let frontmatter = {}
  try {
    const parsed = parseYaml(match[1])
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) frontmatter = parsed
  } catch {
    frontmatter = {}
  }
  return { frontmatter, body: normalized.slice(match[0].length) }
}

function tryStat(file, wantDir) {
  try {
    const stat = statSync(file)
    return wantDir ? stat.isDirectory() : stat.isFile()
  } catch {
    return false
  }
}

export function resolveDemoFile(...paths) {
  const filepath = resolve(...paths)
  if (tryStat(filepath, false)) return filepath
  if (tryStat(filepath, true)) {
    for (const ext of codeExtensions) {
      const candidate = filepath + '/index' + ext
      if (tryStat(candidate, false)) return candidate
    }
  } else {
    for (const ext of codeExtensions) {
      const candidate = filepath + ext
      if (tryStat(candidate, false)) return candidate
    }
  }
  return null
}

function isEscaped(str, fromIndex) {
  let i = fromIndex
  let count = 0
  while (i && str.charCodeAt(--i) === 92) count++
  return count % 2 === 1
}

export function scanImports(code) {
  const imports = []
  const lexer =
    /(\/\/.*$)|(\/\*)|(?:^[ \t]*import(?: [^\n]+? from)?[ ]+["'`]([^"'`]+)["'`])|(?:(?<=[^\w.$])(?:require|import)\(\s*["'`]([^"'`]+)["'`]\s*\))/gm
  while (true) {
    const match = lexer.exec(code)
    if (!match) return imports
    if (match[1]) continue
    if (match[2]) {
      let start = match.index + 2
      while (true) {
        const end = code.indexOf('*/', start)
        if (end < 0) return imports
        if (isEscaped(code, end)) {
          start = end + 1
          continue
        }
        lexer.lastIndex = end + 2
        break
      }
    } else {
      const target = match[3] || match[4]
      if (target && !imports.includes(target)) imports.push(target)
    }
  }
}

export function readDemoSources(
  filePath,
  { scanImport = true, deferHighlight = false, transformRawCode, onReadFile } = {},
) {
  const sources = []
  const seen = new Set()

  function readSingle(targetPath, allowStandaloneTransform) {
    let rawCode = ''
    try {
      rawCode = readFileSync(targetPath, 'utf-8')
      onReadFile?.(targetPath)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    const finalCode = allowStandaloneTransform && transformRawCode ? transformRawCode(rawCode, targetPath) : rawCode
    const name = basename(targetPath)
    return {
      name,
      filePath: targetPath,
      rawCode: finalCode,
      highlightCode: deferHighlight ? '' : highlightCode(finalCode, extname(name).slice(1)),
    }
  }

  function walkImports(rawCode, dirPath) {
    for (const mod of scanImports(rawCode)) {
      if (!mod.startsWith('.')) continue
      const resolved = resolveDemoFile(dirPath, mod)
      if (!resolved || seen.has(resolved)) continue
      seen.add(resolved)
      const entry = readSingle(resolved, false)
      sources.push(entry)
      if (resolved.split(sep).some((part) => part === '__demos__' || part === 'example')) {
        walkImports(entry.rawCode, dirname(resolved))
      }
    }
  }

  seen.add(filePath)
  const primary = readSingle(filePath, true)
  sources.push(primary)
  if (scanImport) walkImports(primary.rawCode, dirname(filePath))
  return sources
}

export function parseNodeAttrs(defaults = {}, attrs = {}) {
  const merged = { ...attrs }
  for (const key of Object.keys(defaults)) {
    if (merged[key] !== undefined) continue
    merged[key] = typeof defaults[key] === 'string' ? defaults[key] : JSON.stringify(defaults[key])
  }
  for (const key of Object.keys(merged)) {
    if (key.startsWith('demoUrl') && typeof merged[key] === 'string' && !merged[key].startsWith('http') && defaults.baseDemoUrl) {
      merged[key] = defaults.baseDemoUrl + merged[key]
    }
    if (merged[key] === 'true') merged[key] = true
    if (merged[key] === 'false') delete merged[key]
  }
  return merged
}

function addContainerSupport(md) {
  const kinds = new Set(['tip', 'warning', 'danger', 'info', 'note', 'details'])
  md.core.ruler.before('block', 'ds_container_preprocess', (state) => {
    const lines = state.src.split('\n')
    let inFence = false
    let fenceMarker = ''
    const out = []
    let openContainers = 0

    for (const line of lines) {
      const trimmed = line.trim()
      const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmed)
      if (fenceMatch) {
        const marker = fenceMatch[1][0]
        if (!inFence) {
          inFence = true
          fenceMarker = marker
        } else if (trimmed.startsWith(marker.repeat(3))) {
          inFence = false
          fenceMarker = ''
        }
        out.push(line)
        continue
      }
      if (inFence) {
        out.push(line)
        continue
      }
      const openMatch = /^:::\s*(tip|warning|danger|info|note|details)(?:\s+(.*))?$/i.exec(trimmed)
      if (openMatch && kinds.has(openMatch[1].toLowerCase())) {
        const kind = openMatch[1].toLowerCase()
        const title = openMatch[2]?.trim() || kind.toUpperCase()
        openContainers++
        if (kind === 'details') {
          out.push(`<details class="ds-container ds-container--details"><summary>${escapeHtml(title)}</summary>\n`)
        } else {
          out.push(
            `<div class="ds-container ds-container--${kind}"><p class="ds-container__title">${escapeHtml(title)}</p>\n`,
          )
        }
        continue
      }
      if (trimmed === ':::' && openContainers > 0) {
        openContainers--
        // Match generic closing block; HTML parsers balance details/div cleanly when non-nested
        out.push('\n</div>\n')
        continue
      }
      out.push(line)
    }
    state.src = out.join('\n')
  })
}

export function stripMarkdownToSearchText(markdown) {
  const { body } = parseFrontmatter(markdown)
  return body
    .replace(/^(`{3,}|~{3,})[\s\S]*?^\1[ \t]*$/gm, ' ')
    .replace(/<demo\b[^>]*?(?:\/>|>\s*<\/demo>)/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function renderMarkdownDocument({
  source,
  filePath,
  root,
  base = '/',
  isBuild = false,
  isDev = !isBuild,
  demoTag = 'demo',
  demoConfig = {},
  codeExtensionsPattern = /\.(vue|jsx|tsx)$/,
  transformRawCode,
  onRegisterSource,
  onReadFile,
  normalizeLink,
  renderPreviewNode,
}) {
  const { frontmatter, body } = parseFrontmatter(source)
  const deps = []
  const headers = []
  const seenSlugs = new Map()
  const dirName = dirname(filePath)
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    highlight: (code, lang) => highlightCode(code, lang),
  })
  addContainerSupport(md)

  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  if (normalizeLink || normalizedBase !== '/') {
    const prev = md.normalizeLink.bind(md)
    md.normalizeLink = (href) => {
      let target = normalizeLink ? normalizeLink(href) : href
      if (
        normalizedBase !== '/' &&
        typeof target === 'string' &&
        target.startsWith('/') &&
        !target.startsWith('//') &&
        !target.startsWith(normalizedBase)
      ) {
        target = normalizedBase.slice(0, -1) + target
      }
      return prev(target)
    }
  }

  // Track unique heading slugs and inject clickable header anchors.
  const typesHeadingPattern = /^(?:types?|类型|类型定义|type\s+definitions?)$/i
  md.core.ruler.after('inline', 'ds_headings', (state) => {
    const tokens = state.tokens
    let inTypesSection = false
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'heading_open') continue
      const level = Number(tokens[i].tag.slice(1))
      const inlineToken = tokens[i + 1]
      const text = inlineToken?.children
        ? inlineToken.children.filter((c) => c.type === 'text' || c.type === 'code_inline').map((c) => c.content).join('')
        : (inlineToken?.content ?? '')
      const baseSlug = slugifyHeading(text)
      const count = seenSlugs.get(baseSlug) ?? 0
      seenSlugs.set(baseSlug, count + 1)
      const slug = count === 0 ? baseSlug : `${baseSlug}-${count}`
      tokens[i].attrSet('id', slug)
      tokens[i].attrJoin('class', 'ds-md-heading')
      tokens[i].attrJoin('class', `ds-md-h${level}`)
      if (level <= 2) {
        inTypesSection = level === 2 && typesHeadingPattern.test(text.trim())
      }
      if (level === 2 || (level === 3 && !inTypesSection)) {
        headers.push({ level, title: text, slug })
      }
      if (inlineToken?.children) {
        const anchorOpen = new state.Token('link_open', 'a', 1)
        anchorOpen.attrSet('class', 'header-anchor')
        anchorOpen.attrSet('href', `#${slug}`)
        anchorOpen.attrSet('aria-hidden', 'true')
        const anchorText = new state.Token('text', '', 0)
        anchorText.content = '#'
        const anchorClose = new state.Token('link_close', 'a', -1)
        inlineToken.children.unshift(anchorOpen, anchorText, anchorClose)
      }
    }
  })

  // Tag Markdown-generated tables, inline code, and links with explicit ds-md-* classes
  // so docs typography styles never rely on bare tag selectors that leak into live demos.
  md.core.ruler.after('ds_headings', 'ds_markdown_classes', (state) => {
    for (const token of state.tokens) {
      if (token.type === 'table_open') {
        token.attrJoin('class', 'ds-md-table')
      } else if (token.type === 'inline' && token.children) {
        for (const child of token.children) {
          if (child.type === 'code_inline') {
            child.attrJoin('class', 'ds-md-code')
          } else if (child.type === 'link_open') {
            const cls = child.attrGet('class') ?? ''
            if (!cls.split(/\s+/).includes('header-anchor')) {
              child.attrJoin('class', 'ds-md-link')
            }
          }
        }
      }
    }
  })

  function compileDemoHtml(fragment) {
    const nodes = parseHtml(fragment)
    const out = []
    for (const node of nodes) {
      if (typeof node !== 'object' || node.tag !== demoTag || typeof node.attrs?.src !== 'string') {
        out.push(node)
        continue
      }
      const props = parseNodeAttrs(demoConfig, { ...node.attrs })
      const isRaw = Reflect.has(props, 'raw')
      const isInline = Reflect.has(props, 'inline')
      const isDebug = Reflect.has(props, 'debug') || Reflect.has(props, 'data-debug')
      const isExternalIframe = Reflect.has(props, 'demoUrl')
      const compPath = resolve(dirName, props.src)
      const compHash = hashDigest(compPath)
      const compName = `VmiV${compHash}`
      const isComponentCode = codeExtensionsPattern.test(extname(props.src))

      props.id = compHash
      props.src = compPath

      if (isDebug && isBuild) continue

      const dep = {
        pagePath: filePath,
        compPath,
        compHash,
        compName,
        compAttrs: props,
        isGenerateIframe: !isRaw && !isInline && isComponentCode && !isExternalIframe,
      }

      if (isInline && isComponentCode) {
        deps.push(dep)
        out.push(`<${compName} />`)
        continue
      }

      if (!isRaw && isComponentCode) {
        const sources = readDemoSources(compPath, {
          scanImport: true,
          deferHighlight: isDev,
          transformRawCode,
          onReadFile,
        })
        let projectRoot = root || dirName
        for (const srcItem of sources) {
          while (relative(projectRoot, srcItem.filePath).startsWith('..' + sep)) {
            const parent = dirname(projectRoot)
            if (parent === projectRoot) break
            projectRoot = parent
          }
        }
        const registeredSources = sources.map((srcItem, idx) => {
          const key = `${compHash}:${srcItem.filePath}`
          const sourceUrl = onRegisterSource
            ? onRegisterSource(key, srcItem, {
                filePath: srcItem.filePath,
                pagePath: filePath,
                highlight: isDev
                  ? () => highlightCode(srcItem.rawCode, extname(srcItem.name).slice(1))
                  : undefined,
              })
            : ''
          return {
            index: idx,
            name: srcItem.name,
            projectPath: `demo/${relative(projectRoot, srcItem.filePath).split(sep).join('/')}`,
            sourceUrl,
          }
        })
        deps.push(dep)
        const iframeSrc = props.demoUrl ? props.demoUrl : `${base}-iframe.html#/${compHash}`
        const titleHtml = props.title
          ? `<div id="${slugifyHeading(props.title)}" class="vmi-previewer-title"><a href="#${slugifyHeading(props.title)}" class="header-anchor">${escapeHtml(props.title)}</a></div>`
          : ''
        const descHtml = props.desc ? `<div class="vmi-previewer-desc">${renderInlineMarkdown(props.desc)}</div>` : ''
        if (renderPreviewNode) {
          out.push(
            renderPreviewNode({
              dep,
              props,
              iframeSrc,
              titleHtml,
              descHtml,
              sources: registeredSources,
              isDev,
            }),
          )
        } else {
          out.push(`<div class="ds-demo"><${compName} /></div>`)
        }
        continue
      }

      // Raw source block
      const rawSources = readDemoSources(compPath, { scanImport: false, deferHighlight: false, onReadFile })
      out.push(rawSources.map((s) => s.highlightCode).join('\n'))
    }
    return renderHtml(out)
  }

  // Expand both ```demo path fences and <demo ...> HTML tokens cleanly
  const defaultFence = md.renderer.rules.fence
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    if (token.info.trim() === demoTag) {
      const src = token.content.trim().split('\n')[0]?.trim()
      if (src) return compileDemoHtml(`<${demoTag} src="${escapeHtml(src)}"></${demoTag}>`)
    }
    return defaultFence
      ? defaultFence(tokens, idx, options, env, self)
      : `<pre class="ds-md-pre" dir="ltr"><code>${escapeHtml(token.content)}</code></pre>`
  }

  md.renderer.rules.code_block = (tokens, idx) =>
    `<pre class="ds-md-pre" dir="ltr"><code>${escapeHtml(tokens[idx].content)}</code></pre>\n`

  const defaultHtmlBlock = md.renderer.rules.html_block
  md.renderer.rules.html_block = (tokens, idx, options, env, self) => {
    const content = tokens[idx].content
    if (content.includes(`<${demoTag}`)) return compileDemoHtml(content)
    return defaultHtmlBlock ? defaultHtmlBlock(tokens, idx, options, env, self) : content
  }

  const defaultHtmlInline = md.renderer.rules.html_inline
  let openDemoDepth = 0
  md.renderer.rules.html_inline = (tokens, idx, options, env, self) => {
    const content = tokens[idx].content
    const closeTag = new RegExp(`^<\\/${demoTag}\\s*>$`, 'i')
    if (openDemoDepth > 0 && closeTag.test(content.trim())) {
      openDemoDepth--
      return ''
    }
    if (content.startsWith(`<${demoTag}`)) {
      if (!/\/>$/.test(content.trim()) && !new RegExp(`<\\/${demoTag}\\s*>$`, 'i').test(content.trim())) {
        openDemoDepth++
      }
      return compileDemoHtml(content)
    }
    return defaultHtmlInline ? defaultHtmlInline(tokens, idx, options, env, self) : content
  }

  // Unwrap standalone <DemoPreview> blocks from wrapping <p> tags without crossing paragraph boundaries.
  const renderedHtml = md.render(body, { filePath })
  const singleDemoPattern = /<p>\s*(<DemoPreview\b(?:(?!<\/?(?:p|DemoPreview)\b)[\s\S])*?<\/DemoPreview>)\s*<\/p>/g
  const leadingDemoPattern = /<p>\s*(<DemoPreview\b(?:(?!<\/?(?:p|DemoPreview)\b)[\s\S])*?<\/DemoPreview>)\s*/g
  const html = renderedHtml
    .replace(singleDemoPattern, '$1')
    .replace(leadingDemoPattern, '$1\n<p>')
  const title =
    typeof frontmatter.title === 'string' && frontmatter.title.trim()
      ? frontmatter.title.trim()
      : (headers.find((h) => h.level === 1)?.title ??
          body.match(/^#\s+(.+)$/m)?.[1]?.trim() ??
          basename(filePath, '.md'))

  return {
    frontmatter,
    title,
    headers,
    deps,
    html,
    searchText: stripMarkdownToSearchText(body),
  }
}

function discoverGroupedDemos(indexPath, language) {
  const indexSource = readFileSync(indexPath, 'utf8')
  const imports = new Map()
  for (const match of indexSource.matchAll(/import\s+(\w+)\s+from\s+['"](\.\/demos\/[^'"]+\.vue)['"]/g)) {
    imports.set(match[1], match[2])
  }
  if (!imports.size) return []

  let messages = {}
  const messagesRequest = indexSource.match(/import\s+messages\s+from\s+['"](.+?\.json)['"]/)?.[1]
  if (messagesRequest) {
    const messagesPath = resolve(dirname(indexPath), messagesRequest)
    if (existsSync(messagesPath)) {
      const catalog = JSON.parse(readFileSync(messagesPath, 'utf8'))
      messages = catalog[language] ?? {}
    }
  }

  return [...indexSource.matchAll(/<section\b[^>]*data-demo=['"]([^'"]+)['"][^>]*>[\s\S]*?<([A-Z]\w*)\b/g)]
    .map((match) => {
      const request = imports.get(match[2])
      if (!request) return undefined
      const name = request.slice(request.lastIndexOf('/') + 1, -4)
      return {
        request: `../example/${request.slice(2)}`,
        title: messages[match[1]] ?? name.replaceAll('-', ' '),
      }
    })
    .filter(Boolean)
}

function replaceGroupedExamples(source, demos, language) {
  const placeholder = (index) => `DS_GROUPED_DEMO_${index}`
  const exampleHeading = /^## (?:案例|Examples?)[ \t]*$/m
  const headingMatch = exampleHeading.exec(source)
  if (!headingMatch) {
    const heading = language === 'en-US' ? '## Examples' : '## 案例'
    const generated = demos.map((demo, index) => `### ${demo.title}\n\n${placeholder(index)}`).join('\n\n')
    const section = `${heading}\n\n${generated}`
    const firstSection = /^## .+$/m
    return firstSection.test(source)
      ? source.replace(firstSection, (existing) => `${section}\n\n${existing}`)
      : `${source.trim()}\n\n${section}\n`
  }

  const bodyStart = headingMatch.index + headingMatch[0].length
  const nextSectionOffset = source.slice(bodyStart).search(/^## .+$/m)
  const bodyEnd = nextSectionOffset < 0 ? source.length : bodyStart + nextSectionOffset
  const body = source.slice(bodyStart, bodyEnd)
  const headings = [...body.matchAll(/^### .+$/gm)]

  if (headings.length < demos.length) {
    const generated = demos.map((demo, index) => `\n\n### ${demo.title}\n\n${placeholder(index)}`).join('')
    return `${source.slice(0, bodyStart)}${generated}\n\n${source.slice(bodyEnd)}`
  }

  const segments = []
  let cursor = 0
  demos.forEach((_, index) => {
    const start = headings[index].index
    const end = headings[index + 1]?.index ?? body.length
    segments.push(body.slice(cursor, start))
    const segment = body
      .slice(start, end)
      .replace(/```[^\n]*\n[\s\S]*?\n```[ \t]*/g, '')
      .trimEnd()
    segments.push(`${segment}\n\n${placeholder(index)}\n\n`)
    cursor = end
  })
  segments.push(body.slice(cursor))
  return `${source.slice(0, bodyStart)}${segments.join('')}${source.slice(bodyEnd)}`
}

/**
 * Expand fenced `demo` blocks, grouped `../example/index.vue` demos, and inline `.vue` import blocks
 * into standard `<demo src="..."></demo>` tags for `vueMarkdownDocs`.
 */
export function expandGroupedDemoMarkdown(source, filePath) {
  const demos = []
  const placeholder = (index) => `DS_GROUPED_DEMO_${index}`
  const addDemo = (request) => {
    demos.push({ request: request.trim() })
    return placeholder(demos.length - 1)
  }

  const offsets = [0]
  for (const line of source.split('\n')) {
    offsets.push(offsets[offsets.length - 1] + line.length + 1)
  }
  const edits = []
  const demoTag = /<demo\b[^>]*\bsrc\s*=\s*(['"])([^'"]+)\1[^>]*(?:\/>|>\s*<\/demo>)/g
  for (const token of new MarkdownIt({ html: true }).parse(source, {})) {
    if (!token.map) continue
    const start = offsets[token.map[0]]
    const end = Math.min(offsets[token.map[1]], source.length)
    if (token.type === 'fence' && token.info.trim() === 'demo') {
      edits.push({ start, end, content: `${addDemo(token.content)}\n` })
    } else if (
      (token.type === 'html_block' || token.type === 'inline') &&
      token.content.replace(demoTag, '').trim() === ''
    ) {
      const original = source.slice(start, end)
      const content = original.replace(demoTag, (_, _quote, request) => `\n\n${addDemo(request)}\n\n`)
      if (content !== original) edits.push({ start, end, content })
    }
  }
  let expanded = source
  for (const edit of edits.reverse()) {
    expanded = expanded.slice(0, edit.start) + edit.content + expanded.slice(edit.end)
  }

  if (!demos.length && /\/src\/[^/]+\/docs\/[^/]+\.md$/.test(filePath.replaceAll('\\', '/'))) {
    const exampleIndexPath = resolve(dirname(filePath), '../example/index.vue')
    const language = filePath.endsWith('/en-US.md') ? 'en-US' : 'zh-CN'
    if (existsSync(exampleIndexPath)) {
      const grouped = discoverGroupedDemos(exampleIndexPath, language)
      if (grouped.length) {
        for (const item of grouped) demos.push(item)
        expanded = replaceGroupedExamples(expanded, demos, language)
      } else {
        demos.push({ request: '../example/index.vue' })
        const tag = placeholder(demos.length - 1)
        const exampleHeading = /^## (?:案例|Examples?)[ \t]*$/m
        if (exampleHeading.test(expanded)) {
          expanded = expanded.replace(exampleHeading, (heading) => `${heading}\n\n${tag}`)
        } else {
          const heading = language === 'en-US' ? '## Examples' : '## 案例'
          const firstSection = /^## .+$/m
          expanded = firstSection.test(expanded)
            ? expanded.replace(firstSection, (section) => `${heading}\n\n${tag}\n\n${section}`)
            : `${expanded.trim()}\n\n${heading}\n\n${tag}\n`
        }
      }
    }
  }

  const withDemos = expanded.replace(
    /DS_GROUPED_DEMO_(\d+)/g,
    (_, index) => `<demo src="${demos[Number(index)].request}"></demo>`,
  )
  return withDemos.replace(
    /^```vue\s*\n((?:import \w+ from ['"][^'"]+\.vue['"]\s*\n)+)```/gm,
    (_, imports) =>
      Array.from(
        imports.matchAll(/from ['"]([^'"]+)['"]/g),
        (match) => `<demo inline src="${match[1]}"></demo>`,
      ).join('\n\n'),
  )
}
