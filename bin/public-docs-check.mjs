import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { markdownSections } from './api-document-structure.mjs'
import { cleanPublicDocumentation } from './clean-public-component-docs.mjs'
import { cedarDemoFamily, demoRefs, groupDemoSections } from './group-demo-sections.mjs'
import { documentationFiles, normalizeApiHeadings } from './normalize-api-headings.mjs'
import { generatedVariables, publicDocumentIssues } from './public-documentation-policy.mjs'

const workspace = fileURLToPath(new URL('../../', import.meta.url))
// Examples quoted inside ordinary Markdown code fences are documentation text.
function authoredDemoRefs(source) {
  let fence = ''
  const refs = []
  const lines = source.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)
  for (const [index, line] of lines.entries()) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (marker) {
      if (!fence) {
        fence = marker[1]
        if (marker[2].trim() === 'demo' && lines[index + 1]?.trim()) refs.push(lines[index + 1].trim())
      } else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = ''
    } else if (!fence) {
      for (const tag of line.matchAll(/<demo\b[^>]*?\bsrc\s*=\s*(["'])(.*?)\1/g)) refs.push(tag[2])
    }
  }
  return refs
}

function demoIdentity(ref) {
  return path.posix
    .normalize(ref)
    .replace(/(^|\/)(?:en-US|zh-CN)\//g, '$1')
    .replace(/\.(?:zh-CN|en-US)\.vue$/, '.vue')
}

function readAuthoredPage(filename, primary) {
  const source = fs.readFileSync(filename, 'utf8')
  const refs = authoredDemoRefs(source)
  const issues = publicDocumentIssues(source)
  if (normalizeApiHeadings(source, primary) !== source) issues.push('Noncanonical API heading or section structure')
  const language = filename.endsWith('en-US.md') ? 'en-US' : 'zh-CN'
  for (const ref of refs) {
    const parts = path.posix.normalize(ref).split('/')
    const markers = [...parts.slice(0, -1), parts.at(-1).split('.').at(-2)]
    if (markers.includes(language === 'en-US' ? 'zh-CN' : 'en-US')) issues.push('Wrong example language: ' + ref)
    if (!markers.includes(language)) {
      const base = path.resolve(path.dirname(filename), ref)
      const localized = [
        path.join(path.dirname(base), language, path.basename(base)),
        base.replace(/\.vue$/, '.' + language + '.vue'),
      ]
      if (localized.some((file) => file !== base && fs.existsSync(file)))
        issues.push('Use the localized example: ' + ref)
    }
    if (!fs.statSync(path.resolve(path.dirname(filename), ref), { throwIfNoEntry: false })?.isFile())
      issues.push('Missing example: ' + ref)
  }
  const api = []
  function visit(section) {
    if (section.title === 'Types') {
      for (const child of section.children) {
        const typeReference =
          /^[`\w.$<>]+$/.test(child.title) ||
          /(?:类型|导入|\btypes?\b|\bimports?\b)/i.test(child.title) ||
          /^(?:export )?(?:interface|type|enum)\s+\w+/m.test(child.body)
        if (!typeReference || /(?:事件参数|event parameter|\b(?:Props|Events|Slots|Methods)$)/i.test(child.title))
          issues.push('Move usage or API details out of Types: ' + child.title)
      }
    }
    if (/^`?<([A-Z][\w.]*)>`?$/.test(section.title))
      issues.push('Use the component name without tag syntax in a heading: ' + section.title)
    if (
      /^(?:本组配置对照|Configuration reference for this comparison)$/.test(section.title) &&
      /^\|\s*(?:配置\s*\|\s*作用\s*\|\s*相关示例|Configuration\s*\|\s*Purpose\s*\|\s*Related examples)\s*\|/m.test(
        section.body,
      )
    )
      issues.push('Generated comparison table repeats the component API')
    if (/^[\w.]+ (?:Props|Events|Slots|Methods)$/.test(section.title)) {
      const lines = section.body.split('\n')
      for (let i = 0; i < lines.length; i++) {
        if (!lines[i].startsWith('|') || /^\|\s*[-:]/.test(lines[i + 1] ?? '')) continue
        const key = lines[i]
          .split(/(?<!\\)\|/)[1]
          ?.trim()
          .replaceAll('`', '')
          .replace(/\s+\*\*\([^)]+\)\*\*$/, '')
        if (/^[\w$][\w$:.-]*(?:\s*\/\s*[\w$:.-]+)*$/.test(key ?? '')) api.push(section.title + ': ' + key)
      }
    }
    section.children.forEach(visit)
  }
  visit(markdownSections(source))
  return { issues, examples: new Set(refs.map(demoIdentity)), api: new Set(api) }
}

export function checkAuthoredDocuments(project) {
  const pages = new Map()
  const issues = []
  for (const { filename, relative, primary } of documentationFiles(workspace, project)) {
    if (project.platform === 'maple' && !/\/docs\/(?:zh-CN|en-US)\.md$/.test(relative)) continue
    const page = readAuthoredPage(filename, primary)
    pages.set(relative, page)
    for (const issue of page.issues) issues.push({ file: relative, issue })
  }
  for (const [file, page] of pages) {
    const peer = file.endsWith('/zh-CN.md')
      ? file.replace(/zh-CN\.md$/, 'en-US.md')
      : file.endsWith('/en-US.md')
        ? file.replace(/en-US\.md$/, 'zh-CN.md')
        : file.endsWith('.en-US.md')
          ? file.replace(/\.en-US\.md$/, '.md')
          : file.replace(/\.md$/, '.en-US.md')
    const other = pages.get(peer)
    if (!other) issues.push({ file, issue: 'Missing localized document: ' + peer })
    else {
      for (const example of page.examples) {
        if (!other.examples.has(example)) issues.push({ file: peer, issue: 'Missing matching example: ' + example })
      }
      for (const key of page.api) {
        if (!other.api.has(key)) issues.push({ file: peer, issue: 'Missing API member: ' + key })
      }
    }
  }
  if (!pages.size) issues.push({ issue: 'No component documents found' })
  return { checked: pages.size, issues }
}

export function reviewPublicDocuments({ write = false, project } = {}) {
  if (!write) {
    if (project) return checkAuthoredDocuments(project)
    const reports = [
      ['cedar', 'cedar-design-web'],
      ['maple', 'maple-design-mobile'],
    ].map(([platform, repo]) => checkAuthoredDocuments({ platform, root: path.resolve(workspace, repo) }))
    return {
      checked: reports.reduce((sum, report) => sum + report.checked, 0),
      issues: reports.flatMap((report) => report.issues),
    }
  }
  const config = Object.fromEntries(
    ['cedar', 'maple'].map((platform) => [
      platform,
      JSON.parse(
        fs.readFileSync(
          new URL(`../configs/demo-groups${platform === 'maple' ? '.maple' : ''}.json`, import.meta.url),
          'utf8',
        ),
      ),
    ]),
  )
  const changes = [],
    issues = []
  let checked = 0
  for (const { filename, primary, relative, platform } of documentationFiles(workspace, project)) {
    const before = fs.readFileSync(filename, 'utf8')
    const family =
      platform === 'cedar' ? cedarDemoFamily(relative) : relative.replace(/\/docs\/(?:zh-CN|en-US)\.md$/, '')
    let next = cleanPublicDocumentation(before, { primary }).text
    next = normalizeApiHeadings(next, primary)
    next = groupDemoSections(next, config[platform][family], /en-US/.test(filename))
    const refs = (text) => demoRefs(text).sort().join('\n')
    if (refs(before) !== refs(next))
      throw new Error('Public documentation must preserve all runnable examples: ' + filename)
    for (const issue of publicDocumentIssues(next)) issues.push({ file: path.relative(workspace, filename), issue })
    checked++
    if (next !== before) {
      changes.push({
        file: path.relative(workspace, filename),
        before: before.replace(generatedVariables, '<!-- generated variable reference omitted from archive -->'),
        afterSha256: createHash('sha256').update(next).digest('hex'),
      })
      if (write) fs.writeFileSync(filename, next)
    }
  }
  if (write && changes.length) {
    const archive = path.join(workspace, 'design-ui/audits/evidence/public-doc-structure-2026-11-09.json')
    fs.mkdirSync(path.dirname(archive), { recursive: true })
    const previous = fs.existsSync(archive) ? JSON.parse(fs.readFileSync(archive, 'utf8')) : []
    fs.writeFileSync(archive, JSON.stringify([...previous, ...changes], null, 2) + '\n')
  }
  return { checked, changed: changes.length, files: changes.map((row) => row.file), issues }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const write = process.argv.includes('--write')
  const platform = process.argv.find((arg) => ['maple', 'cedar'].includes(arg))
  if (write && platform) throw new Error('Use the repository maintenance command to rewrite documentation')
  const result = reviewPublicDocuments({ write, project: platform && { root: process.cwd(), platform } })
  console.log(JSON.stringify(result, null, 2))
  if (result.issues.length || (!write && result.changed)) process.exitCode = 1
}
