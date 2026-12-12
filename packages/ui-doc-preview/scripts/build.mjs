import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import {
  isCallExpression,
  isCallSignatureDeclaration,
  isIdentifier,
  isImportDeclaration,
  isLiteralTypeNode,
  isNamedImports,
  isPropertySignatureDeclaration,
  isStringLiteral,
  isTupleTypeNode,
  isTypeLiteralNode,
} from 'typescript/ast'
import { API } from 'typescript/sync'
import { build } from 'vite'
import { parse as parseSfc } from 'vue/compiler-sfc'

const pkgRoot = fileURLToPath(new URL('..', import.meta.url))
const srcDir = resolve(pkgRoot, 'src')
const adapterDir = resolve(srcDir, 'adapter')
const distDir = resolve(pkgRoot, 'dist')

function toOnPropName(eventName) {
  const camel = eventName.replace(/-([a-zA-Z0-9])/g, (_, ch) => ch.toUpperCase())
  return 'on' + camel.slice(0, 1).toUpperCase() + camel.slice(1)
}

function buildEmitPropsType(typeNode, sourceText, sourceFile) {
  if (!isTypeLiteralNode(typeNode)) return null
  const entries = []
  for (const member of typeNode.members) {
    if (isPropertySignatureDeclaration(member) && member.type && isTupleTypeNode(member.type)) {
      const rawName = member.name.getText(sourceFile).replace(/^['"]|['"]$/g, '')
      const params = member.type.elements
        .map((el, idx) => {
          const text = sourceText.slice(el.getStart(sourceFile), el.end)
          return text.includes(':') ? text : `arg${idx}: ${text}`
        })
        .join(', ')
      entries.push(`${JSON.stringify(toOnPropName(rawName))}?: (${params}) => any`)
    } else if (isCallSignatureDeclaration(member) && member.parameters.length >= 1) {
      const firstParam = member.parameters[0]
      if (firstParam.type && isLiteralTypeNode(firstParam.type) && isStringLiteral(firstParam.type.literal)) {
        const rawName = firstParam.type.literal.text
        const restParams = member.parameters
          .slice(1)
          .map((param) => sourceText.slice(param.getStart(sourceFile), param.end))
          .join(', ')
        entries.push(`${JSON.stringify(toOnPropName(rawName))}?: (${restParams}) => any`)
      }
    }
  }
  return entries.length ? `{\n  ${entries.join('\n  ')}\n}` : null
}

function collectIdentifiers(node, out) {
  if (!node) return
  if (isIdentifier(node)) out.add(node.text)
  node.forEachChild((child) => collectIdentifiers(child, out))
}

function findCall(node, name) {
  if (!node) return null
  if (isCallExpression(node) && isIdentifier(node.expression) && node.expression.text === name) {
    return node
  }
  let found = null
  node.forEachChild((child) => {
    if (!found) found = findCall(child, name)
  })
  return found
}

function generateVueComponentDeclarations(api) {
  const distAdapterDir = resolve(distDir, 'adapter')
  mkdirSync(distAdapterDir, { recursive: true })
  const vueFiles = readdirSync(adapterDir)
    .filter((name) => name.endsWith('.vue'))
    .sort()

  for (const fileName of vueFiles) {
    const filePath = join(adapterDir, fileName)
    const sfcSource = readFileSync(filePath, 'utf8')
    const { descriptor, errors } = parseSfc(sfcSource, { filename: filePath })
    if (errors.length) {
      throw new Error(`Failed to parse ${fileName}: ${errors[0]}`)
    }

    const scriptContent = descriptor.scriptSetup?.content ?? ''
    const baseName = basename(fileName, '.vue')
    const outPath = join(distAdapterDir, `${baseName}.d.ts`)

    if (!scriptContent.trim()) {
      writeFileSync(
        outPath,
        "import type { DefineComponent } from 'vue'\n\ndeclare const _default: DefineComponent<{}>\nexport default _default\n",
      )
      continue
    }

    const lease = api.createSourceFile(`${filePath}.ts`, scriptContent)
    try {
      const sf = lease.sourceFile
      const propsCall = findCall(sf, 'defineProps')
      const emitsCall = findCall(sf, 'defineEmits')
      const propsTypeNode = propsCall?.typeArguments?.[0] ?? null
      const emitsTypeNode = emitsCall?.typeArguments?.[0] ?? null

      const usedIdentifiers = new Set()
      collectIdentifiers(propsTypeNode, usedIdentifiers)
      collectIdentifiers(emitsTypeNode, usedIdentifiers)

      const vueNamedTypes = new Set(['DefineComponent'])
      const importLines = []

      for (const stmt of sf.statements) {
        if (!isImportDeclaration(stmt) || !isStringLiteral(stmt.moduleSpecifier)) continue
        const specifier = stmt.moduleSpecifier.text
        const bindings = stmt.importClause?.namedBindings
        if (!bindings || !isNamedImports(bindings)) continue

        const kept = []
        for (const el of bindings.elements) {
          const localName = el.name.text
          if (!usedIdentifiers.has(localName)) continue
          const importedName = el.propertyName ? `${el.propertyName.text} as ${localName}` : localName
          if (specifier === 'vue') {
            vueNamedTypes.add(importedName)
          } else {
            kept.push(importedName)
          }
        }
        if (kept.length) {
          importLines.push(`import type { ${kept.join(', ')} } from ${JSON.stringify(specifier)}`)
        }
      }

      const propsText = propsTypeNode ? scriptContent.slice(propsTypeNode.getStart(sf), propsTypeNode.end) : null
      const emitsText = emitsTypeNode ? buildEmitPropsType(emitsTypeNode, scriptContent, sf) : null

      let componentProps = '{}'
      if (propsText && emitsText) {
        componentProps = `${propsText} & ${emitsText}`
      } else if (propsText) {
        componentProps = propsText
      } else if (emitsText) {
        componentProps = emitsText
      }

      const lines = [
        `import type { ${[...vueNamedTypes].sort().join(', ')} } from 'vue'`,
        ...importLines,
        '',
        `declare const _default: DefineComponent<${componentProps}>`,
        'export default _default',
        '',
      ]
      writeFileSync(outPath, lines.join('\n'))
    } finally {
      lease.dispose()
    }
  }
}

async function main() {
  rmSync(distDir, { recursive: true, force: true })
  mkdirSync(distDir, { recursive: true })

  // 1. Copy shared demo groups metadata
  copyFileSync(resolve(pkgRoot, '../../configs/demo-groups.json'), resolve(distDir, 'demo-groups.json'))

  // 2. Build ESM JS + extract SFC styles via Vite 8
  await build({
    configFile: false,
    root: pkgRoot,
    logLevel: 'warn',
    plugins: [vue()],
    define: {
      'import.meta.env.BASE_URL': 'import.meta.env?.BASE_URL',
    },
    build: {
      outDir: distDir,
      emptyOutDir: false,
      cssCodeSplit: false,
      minify: false,
      sourcemap: false,
      lib: {
        entry: {
          index: resolve(srcDir, 'index.ts'),
          'scroll-hash': resolve(srcDir, 'scroll-hash.ts'),
        },
        formats: ['es'],
        fileName: (_format, entryName) => `${entryName}.js`,
      },
      rolldownOptions: {
        external: ['vue', 'vue-router', 'prismjs', /^prismjs\//, 'sucrase'],
      },
    },
  })

  // 3. Combine core/style.css + compiled SFC scoped/global CSS into dist/style.css
  const coreCss = readFileSync(resolve(srcDir, 'core/style.css'), 'utf8')
  const emittedCssFiles = readdirSync(distDir)
    .filter((name) => name.endsWith('.css'))
    .sort()
  const sfcCssParts = []
  for (const cssFile of emittedCssFiles) {
    const cssPath = join(distDir, cssFile)
    sfcCssParts.push(readFileSync(cssPath, 'utf8').replace(/\/\*\$vite\$:\d+\*\/\s*$/, ''))
    if (cssFile !== 'style.css') {
      rmSync(cssPath)
    }
  }
  const combinedCss = [coreCss.trimEnd(), ...sfcCssParts.map((part) => part.trim()).filter(Boolean)].join('\n\n') + '\n'
  writeFileSync(resolve(distDir, 'style.css'), combinedCss)

  // 4. Emit .d.ts declarations for all TypeScript modules and Vue SFCs
  const tsc = spawnSync(
    process.execPath,
    [resolve(pkgRoot, '../../node_modules/typescript/bin/tsc'), '-p', resolve(pkgRoot, 'tsconfig.build.json')],
    { cwd: pkgRoot, encoding: 'utf8' },
  )
  if (tsc.status !== 0) {
    throw new Error(`tsc declaration emit failed:\n${tsc.stdout}\n${tsc.stderr}`)
  }

  const api = new API()
  try {
    generateVueComponentDeclarations(api)
  } finally {
    await api.close()
  }

  // Rewrite `.vue` relative re-exports in dist/adapter/index.d.ts to extensionless `.d.ts` paths
  const adapterIndexDts = resolve(distDir, 'adapter/index.d.ts')
  if (existsSync(adapterIndexDts)) {
    const content = readFileSync(adapterIndexDts, 'utf8').replace(/(from\s+['"]\.\/[^'"]+)\.vue(['"])/g, '$1$2')
    writeFileSync(adapterIndexDts, content)
  }
}

await main()
