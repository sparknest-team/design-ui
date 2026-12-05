import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const root = new URL('../../cedar-design-web/packages/ui/package.json', import.meta.url)
const require = createRequire(root)
const { slugify } = await import(require.resolve('@mdit-vue/shared'))

export { slugify }

// Match the visible heading in each language by example file. English documents
// may reorder examples and may reference either a shared or a localized file.
export function demoLinks(base, file, mobile) {
  if (!fs.existsSync(file)) return []
  const text = fs.readFileSync(file, 'utf8')
  const examples = []
  const anchors = new Set()
  let heading
  let fence = ''
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) {
      fence = fence ? '' : line.trim() || '```'
      continue
    }
    if (!fence && /^#{1,6} /.test(line)) {
      const title = line.replace(/^#+ /, '').trim()
      const slug = slugify(title)
      let anchor = slug
      for (let n = 1; anchors.has(anchor); n++) anchor = slug + '-' + n
      anchors.add(anchor)
      heading = { title, anchor }
    }
    const source = mobile && fence === '```demo' ? line.trim() : !fence && line.match(/<demo\b[^>]*src="([^"]+)"/)?.[1]
    if (!heading || !source || !source.endsWith('.vue')) continue
    const relative = path.relative(base, path.resolve(path.dirname(file), source))
    examples.push({ ...heading, source: relative.replace('/en-US/', '/').replace(/\.en-US\.vue$/, '.vue') })
  }
  return examples
}

export function localizedDemos(base, zhFile, enFile, mobile = false) {
  const en = new Map(demoLinks(base, enFile, mobile).map(demo => [demo.source, demo]))
  return demoLinks(base, zhFile, mobile).map(demo => {
    const translated = en.get(demo.source)
    return { ...demo, enTitle: translated?.title, enAnchor: translated?.anchor }
  })
}
