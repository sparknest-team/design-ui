import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

function walkLess(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (['__demos__', '__tests__', 'example', 'docs', 'node_modules'].includes(entry.name)) return []
    const full = resolve(dir, entry.name)
    if (entry.isDirectory()) return walkLess(full)
    return entry.name.endsWith('.less') ? [full] : []
  })
}

function extractRepoTokens(srcDir, prefix, darkAttr) {
  const lightVars = new Map()
  const darkVars = new Map()
  const byComponent = {}

  for (const file of walkLess(srcDir).sort()) {
    const rel = relative(srcDir, file).replaceAll('\\', '/')
    const comp = rel.split('/')[0]
    const raw = readFileSync(file, 'utf8')
    const clean = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

    const darkRe = new RegExp(`:root\\[${darkAttr}=['"]?dark['"]?\\]\\s*\\{([^}]*)\\}`, 'gs')
    const varRe = new RegExp(`(--${prefix}-[a-zA-Z0-9_-]+)\\s*:\\s*([^;{}]+)`, 'g')

    const compBucket = (byComponent[comp] ??= { light: {}, dark: {} })

    for (const block of clean.matchAll(darkRe)) {
      for (const m of block[1].matchAll(varRe)) {
        const key = m[1]
        const val = m[2].trim()
        darkVars.set(key, val)
        compBucket.dark[key] = val
      }
    }

    const lightOnly = clean.replace(darkRe, '')
    for (const m of lightOnly.matchAll(varRe)) {
      const key = m[1]
      const val = m[2].trim()
      if (!lightVars.has(key)) lightVars.set(key, val)
      if (!(key in compBucket.light)) compBucket.light[key] = val
    }
  }

  return {
    totalLight: lightVars.size,
    totalDarkOverrides: darkVars.size,
    components: byComponent,
  }
}

export function captureBaselineSnapshot({ workspaceRoot, outputPath }) {
  const cedarSrc = resolve(workspaceRoot, 'cedar-design-web/packages/ui/src')
  const mapleSrc = resolve(workspaceRoot, 'maple-design-mobile/packages/ui/src')

  const snapshot = {
    capturedAt: '2026-12-18',
    description:
      'Pre-DTCG baseline token declarations for A/B visual recipe verification in Token Matrix Studio',
    cedar: extractRepoTokens(cedarSrc, 'c', 'cedar-theme'),
    maple: extractRepoTokens(mapleSrc, 'mp', 'maple-theme'),
  }

  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, JSON.stringify(snapshot, null, 2) + '\n', 'utf8')
  return snapshot
}
