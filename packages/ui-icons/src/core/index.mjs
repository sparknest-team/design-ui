import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, resolve } from 'node:path'
import { optimize } from 'svgo'

export const pascalCase = (value) =>
  value
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

export async function svgFiles(root) {
  const entries = await readdir(root, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map(async (entry) => {
        const path = resolve(root, entry.name)
        return entry.isDirectory() ? svgFiles(path) : path.endsWith('.svg') ? [path] : []
      }),
    )
  )
    .flat()
    .sort()
}

export function iconSpinStylesheet(classPrefix) {
  return `svg.${classPrefix}--spin {
  animation: ${classPrefix}-spin var(--${classPrefix.replace(/-svg-icon$/, '')}-icon-spin-duration, 1s) infinite linear;
}

@keyframes ${classPrefix}-spin {
  from { rotate: 0deg; }
  to { rotate: 360deg; }
}

@media (prefers-reduced-motion: reduce) {
  svg.${classPrefix}--spin { animation: none; }
}
`
}

export async function optimizeSvgAsset(filePath, options = {}) {
  const source = await readFile(filePath, 'utf8')
  const rawName = basename(filePath, '.svg')
  const preserveColor = rawName.endsWith('-color')
  const normalizedSource = source.replace(/<svg\b[^>]*>/i, (root) => {
    const withoutStrokeDefaults = root.replace(/\s+stroke-(?:width|linecap|linejoin)=(?:"[^"]*"|'[^']*')/gi, '')
    return preserveColor ? withoutStrokeDefaults : withoutStrokeDefaults.replace(/\s+fill=(?:"[^"]*"|'[^']*')/gi, '')
  })
  const rootUsesNoFill = /<svg\b[^>]*\bfill=["']none["']/i.test(source)
  const extraPlugins = typeof options.plugins === 'function'
    ? options.plugins({ rawName, preserveColor, rootUsesNoFill })
    : (options.svgoPlugins ?? [])
  const result = optimize(normalizedSource, {
    path: filePath,
    plugins: [
      'preset-default',
      'removeDimensions',
      {
        name: 'removeAttrs',
        params: {
          attrs: preserveColor
            ? ['class', 'style']
            : ['class', 'style', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
        },
      },
      ...extraPlugins,
    ],
  })
  return { rawName, preserveColor, rootUsesNoFill, svg: result.data }
}

export async function syncGeneratedIconFiles({ sourceRoot, expected, icons, check = false }) {
  const stale = []
  for (const [target, content] of expected) {
    const path = resolve(sourceRoot, target)
    if (check) {
      try {
        if ((await readFile(path, 'utf8')) !== content) stale.push(target)
      } catch {
        stale.push(target)
      }
    } else {
      await mkdir(dirname(path), { recursive: true })
      await writeFile(path, content)
    }
  }

  const expectedDirs = new Set(icons.map(({ fileName }) => fileName))
  try {
    for (const entry of await readdir(sourceRoot, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith('icon-') && !expectedDirs.has(entry.name)) {
        if (check) stale.push(entry.name)
        else await rm(resolve(sourceRoot, entry.name), { recursive: true, force: true })
      }
    }
  } catch (error) {
    if (check || error?.code !== 'ENOENT') throw error
  }
  if (stale.length) throw new Error(`Generated icon sources are stale:\n${stale.join('\n')}`)
  return { iconCount: icons.length, fileCount: expected.size }
}
