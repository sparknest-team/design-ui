import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, relative, resolve } from 'node:path'
import less from 'less'

export async function walk(root) {
  const entries = await readdir(root, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map(async (entry) => {
        const path = resolve(root, entry.name)
        return entry.isDirectory() ? walk(path) : [path]
      }),
    )
  )
    .flat()
}

export function run(binary, args, cwd) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(binary, args, { cwd, stdio: 'inherit' })
    child.on('error', reject)
    child.on('exit', (code) =>
      code === 0 ? resolvePromise() : reject(new Error(`${binary} exited with code ${code}`)),
    )
  })
}

export function styleImportPlugin() {
  return {
    name: 'loca-style-import',
    transform(code, id) {
      if (!/\.(?:[cm]?[jt]sx?|vue)$/.test(id)) return
      return code.replace(/((?:import|from)\s*['"][^'"]+)\.less(['"])/g, '$1.css$2')
    },
  }
}

export function externalMatcher(externals) {
  return (id) => {
    if (/\.(?:css|less|scss|sass)$/.test(id)) return true
    return externals.some((name) => id === name || id.startsWith(`${name}/`))
  }
}

export function isSkippedSource(path) {
  return /(?:^|\/)(?:example|__tests__|docs)(?:\/|$)/.test(path.replaceAll('\\', '/'))
}

export async function renderLessFile(path) {
  const source = await readFile(path, 'utf8')
  const { css } = await less.render(source, { filename: path, javascriptEnabled: true })
  return css
}

export async function renderAggregatedLibraryCss(sourceRoot) {
  const foundation = 'style/index.less'
  const foundationPath = resolve(sourceRoot, foundation)
  const sourceFiles = await walk(sourceRoot)
  const styleLess = sourceFiles
    .map((path) => relative(sourceRoot, path).replaceAll('\\', '/'))
    .filter((rel) => /(?:^|\/)style\/index\.less$/.test(rel) && rel !== foundation)
    .sort()

  if (!existsSync(foundationPath) && !styleLess.length) {
    return null
  }

  const lines = []
  const seen = new Set()
  const collect = async (path) => {
    if (seen.has(path) || !existsSync(path)) return
    seen.add(path)
    if (path.endsWith('.css')) {
      lines.push(`@import (inline) ${JSON.stringify(path)};`)
      return
    }
    if (path.endsWith('.less')) {
      lines.push(`@import "./${relative(sourceRoot, path).replaceAll('\\', '/')}";`)
      return
    }
    const source = await readFile(path, 'utf8')
    for (const match of source.matchAll(/import\s+['"]([^'"]+)['"]/g)) {
      if (!match[1].startsWith('.') && !match[1].endsWith('.css')) continue
      const target = match[1].startsWith('.') ? resolve(dirname(path), match[1]) : createRequire(path).resolve(match[1])
      await collect(/\.(?:less|css|ts)$/.test(target) ? target : resolve(target, 'index.ts'))
    }
  }
  if (existsSync(foundationPath)) {
    await collect(foundationPath)
  }
  for (const entry of sourceFiles.filter((path) => /\/style\/index\.ts$/.test(path.replaceAll('\\', '/'))).sort()) {
    await collect(entry)
  }
  for (const rel of styleLess) {
    await collect(resolve(sourceRoot, rel))
  }

  const { css } = await less.render(lines.join('\n'), {
    filename: resolve(sourceRoot, 'index.less'),
    javascriptEnabled: true,
  })
  return css
}

export async function compileStyles(config, { afterComponentStyles } = {}) {
  const { root, sourceDir, outputs, bundleName, cssVariables } = config
  const sourceRoot = resolve(root, sourceDir)
  const sourceFiles = await walk(sourceRoot)
  const files = new Set()
  const foundationStyle = resolve(sourceRoot, 'style/index.less')
  const fullCssEntry = resolve(sourceRoot, config.fullCssEntry ?? 'index.less')
  if (existsSync(foundationStyle)) {
    files.add(foundationStyle)
  }
  if (cssVariables) {
    const cssVariablesPath = resolve(sourceRoot, cssVariables)
    if (existsSync(cssVariablesPath)) {
      files.add(cssVariablesPath)
    }
  }
  const styleEntries = sourceFiles.filter((path) => /\/style\/index\.ts$/.test(path.replaceAll('\\', '/')))

  for (const sourcePath of sourceFiles.filter(
    (path) => /\.(?:[cm]?[jt]sx?|vue)$/.test(path) && !isSkippedSource(relative(sourceRoot, path)),
  )) {
    const source = await readFile(sourcePath, 'utf8')
    for (const match of source.matchAll(/(?:import|from)\s*['"]([^'"]+\.less)['"]/g)) {
      files.add(resolve(dirname(sourcePath), match[1]))
    }
  }

  await Promise.all(
    [...files].map(async (path) => {
      if (!existsSync(path)) {
        return
      }
      const css = await renderLessFile(path)
      const target = relative(sourceRoot, path).replace(/\.less$/, '.css')
      await Promise.all(
        outputs.map(async (output) => {
          await mkdir(dirname(resolve(root, output, target)), { recursive: true })
          await writeFile(resolve(root, output, target), css)
        }),
      )
    }),
  )

  await Promise.all(
    styleEntries.map(async (entry) => {
      const styleDir = dirname(entry)
      const targetDir = relative(sourceRoot, styleDir)
      const source = await readFile(entry, 'utf8')
      const imports = [
        ...new Set(
          [...source.matchAll(/import\s+['"]([^'"]+)['"]/g)].map((match) => match[1].replace(/\.less$/, '.css')),
        ),
      ]
      const resolveImport = (specifier, extension) => {
        if (specifier.startsWith('.') && existsSync(resolve(styleDir, specifier, 'index.ts'))) {
          return `${specifier}/index.${extension}`
        }
        return specifier.replace(/\.ts$/, `.${extension}`)
      }
      const esCode = imports.length
        ? imports.map((s) => `import '${resolveImport(s, 'js')}'\n`).join('')
        : 'export {}\n'
      const cjsCode = imports.length
        ? imports.map((s) => `require('${resolveImport(s, 'cjs')}')\n`).join('')
        : "'use strict'\n"
      await Promise.all([
        mkdir(resolve(root, 'es', targetDir), { recursive: true }),
        mkdir(resolve(root, 'lib', targetDir), { recursive: true }),
      ])
      await Promise.all([
        writeFile(resolve(root, 'es', targetDir, 'index.js'), esCode),
        writeFile(resolve(root, 'es', targetDir, 'index.d.ts'), 'export {}\n'),
        writeFile(resolve(root, 'lib', targetDir, 'index.cjs'), cjsCode),
        writeFile(resolve(root, 'lib', targetDir, 'index.d.cts'), 'export {}\n'),
      ])
    }),
  )

  if (afterComponentStyles) {
    await afterComponentStyles(config)
  }

  let bundleCss = null
  if (existsSync(fullCssEntry)) {
    bundleCss = await renderLessFile(fullCssEntry)
  } else {
    bundleCss = await renderAggregatedLibraryCss(sourceRoot)
  }
  if (bundleCss == null) {
    const cssFiles = (await walk(resolve(root, 'es'))).filter(
      (path) => path.endsWith('.css') && !path.endsWith(`${bundleName}.css`),
    )
    bundleCss = (await Promise.all(cssFiles.map((path) => readFile(path, 'utf8')))).join('\n')
  }

  await Promise.all(
    outputs.map(async (output) => {
      await mkdir(resolve(root, output), { recursive: true })
      await writeFile(resolve(root, output, `${bundleName}.css`), bundleCss)
    }),
  )
}

export async function assertNoBundlerHelpers(config) {
  const root = resolve(config.root)
  const markers = ['_virtual/preload-helper', '__vitePreload']
  const offenders = []
  for (const output of ['es', 'lib']) {
    const dir = resolve(root, output)
    if (!existsSync(dir)) continue
    for (const path of await walk(dir)) {
      if (!/\.[cm]?js$/.test(path)) continue
      const code = await readFile(path, 'utf8')
      if (markers.some((marker) => code.includes(marker))) {
        offenders.push(relative(root, path))
      }
    }
  }
  if (offenders.length) {
    throw new Error(
      [
        'Library output contains bundler-private preload helpers; consumers bundling with rolldown/vite 8 cannot parse them:',
        ...offenders.map((path) => `  ${path}`),
        'Replace the dynamic import() in the matching source file with a static import and mark the module external.',
      ].join('\n'),
    )
  }
}
