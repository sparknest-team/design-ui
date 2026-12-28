import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, relative, resolve } from 'node:path'
import less from 'less'
import { isSkippedSource, walk } from '../core/styles.mjs'

export function extractVueStyleBlocks(source) {
  const blocks = []
  const re = /<style\b([^>]*)>([\s\S]*?)<\/style>/g
  for (const match of source.matchAll(re)) {
    blocks.push({ attrs: match[1] ?? '', content: match[2] ?? '' })
  }
  return blocks
}

export async function compileVueSfcStyles({ root, sourceDir, outputs }) {
  const sourceRoot = resolve(root, sourceDir)
  const sourceFiles = (await walk(sourceRoot)).filter(
    (path) => path.endsWith('.vue') && !isSkippedSource(relative(sourceRoot, path)),
  )

  for (const sourcePath of sourceFiles) {
    const source = await readFile(sourcePath, 'utf8')
    const blocks = extractVueStyleBlocks(source)
    const rel = relative(sourceRoot, sourcePath).replaceAll('\\', '/')
    const name = basename(sourcePath, '.vue')
    const dir = dirname(rel)

    for (const [index, block] of blocks.entries()) {
      const lang = /\blang\s*=\s*['"]([^'"]+)['"]/.exec(block.attrs)?.[1] ?? 'css'
      const fileName = index === 0 ? `${name}.css` : `${name}-${index}.css`
      const target = dir === '.' ? fileName : `${dir}/${fileName}`
      let css = block.content
      if (lang === 'less') {
        const rendered = await less.render(block.content, {
          filename: sourcePath,
          javascriptEnabled: true,
        })
        css = rendered.css
      }
      await Promise.all(
        outputs.map(async (output) => {
          await mkdir(dirname(resolve(root, output, target)), { recursive: true })
          await writeFile(resolve(root, output, target), css)
        }),
      )
    }
  }
}

export async function rewriteComponentStyleEntries({ root, cssVariables }) {
  const skip = new Set(['styles', 'style'])
  const esRoot = resolve(root, 'es')
  if (!existsSync(esRoot)) {
    return
  }
  const dirs = (await readdir(esRoot, { withFileTypes: true })).filter(
    (entry) => entry.isDirectory() && !skip.has(entry.name),
  )

  await Promise.all(
    dirs.map(async (entry) => {
      const dirRoot = resolve(esRoot, entry.name)
      const cssFiles = (await walk(dirRoot)).filter((path) => {
        const rel = relative(dirRoot, path).replaceAll('\\', '/')
        return path.endsWith('.css') && !rel.startsWith('style/')
      })
      if (!cssFiles.length) {
        return
      }
      const specs = cssFiles.map((path) => `../${relative(dirRoot, path).replaceAll('\\', '/')}`)
      const lines = specs.map((spec) => `import '${spec}'`)
      if (cssVariables) {
        lines.unshift(`import '../../${cssVariables.replace(/\.less$/, '.css')}'`)
      }
      const esCode = `${lines.join('\n')}\n`
      const cjsCode = esCode.replace(/^import '([^']+)'$/gm, "require('$1')")
      await Promise.all([
        mkdir(resolve(root, 'es', entry.name, 'style'), { recursive: true }),
        mkdir(resolve(root, 'lib', entry.name, 'style'), { recursive: true }),
      ])
      await writeFile(resolve(root, 'es', entry.name, 'style', 'index.js'), esCode)
      await writeFile(resolve(root, 'es', entry.name, 'style', 'index.d.ts'), 'export {}\n')
      await writeFile(resolve(root, 'lib', entry.name, 'style', 'index.cjs'), cjsCode)
      await writeFile(resolve(root, 'lib', entry.name, 'style', 'index.d.cts'), 'export {}\n')
    }),
  )
}
