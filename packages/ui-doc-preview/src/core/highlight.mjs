import { createHash } from 'node:crypto'
import MarkdownIt from 'markdown-it'
import Prism from 'prismjs'
import 'prismjs/components/prism-typescript.js'
import 'prismjs/components/prism-jsx.js'
import 'prismjs/components/prism-tsx.js'
import 'prismjs/components/prism-json.js'
import 'prismjs/components/prism-less.js'
import 'prismjs/components/prism-scss.js'
import 'prismjs/components/prism-bash.js'

if (Prism.languages.markup?.tag?.addInlined) {
  Prism.languages.markup.tag.addInlined('script', 'typescript')
}

const grammars = {
  vue: 'markup',
  html: 'markup',
  svg: 'markup',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  sh: 'bash',
  shell: 'bash',
}

export const escapeHtml = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function createHighlightCache(limit = 500) {
  const entries = new Map()
  return (code, key, render) => {
    const digest = createHash('sha1').update(String(key)).update('\0').update(code).digest('hex')
    const cached = entries.get(digest)
    if (cached !== undefined) {
      entries.delete(digest)
      entries.set(digest, cached)
      return cached
    }
    const html = render()
    if (entries.size >= limit) entries.delete(entries.keys().next().value)
    entries.set(digest, html)
    return html
  }
}

const cachedHighlight = createHighlightCache()
const inlineMarkdown = new MarkdownIt({ html: true, linkify: true })
inlineMarkdown.core.ruler.after('inline', 'ds_inline_classes', (state) => {
  for (const token of state.tokens) {
    if (token.type !== 'inline' || !token.children) continue
    for (const child of token.children) {
      if (child.type === 'code_inline') child.attrJoin('class', 'ds-md-code')
      else if (child.type === 'link_open') child.attrJoin('class', 'ds-md-link')
    }
  }
})

export function highlightCode(code, lang = 'text') {
  return cachedHighlight(code, lang, () => {
    const normalized = String(lang || 'text').toLowerCase()
    const language = grammars[normalized] ?? normalized
    const grammar = Prism.languages[language]
    const html = grammar ? Prism.highlight(code, grammar, language) : escapeHtml(code)
    return `<pre class="cedar-demo-code language-${escapeHtml(language)}" dir="ltr"><code>${html}</code></pre>`
  })
}

export function renderInlineMarkdown(text) {
  return inlineMarkdown.render(text)
}
