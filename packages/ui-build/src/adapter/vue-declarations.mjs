import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { loadTypeScript7Sync } from '../core/ts7-bridge.mjs'

const require = createRequire(import.meta.url)

const baselines = new Map()
function baseline(api, packageDirectory) {
  let root = resolve(packageDirectory)
  while (!existsSync(join(root, 'node_modules/vue-compat-min/package.json')) && root !== dirname(root)) {
    root = dirname(root)
  }
  // Workspaces may explicitly select their minimum; standalone projects use
  // the tool's pinned Vue 3.2.0 baseline instead of relying on a sibling repo.
  const hasWorkspaceBaseline = existsSync(join(root, 'node_modules/vue-compat-min/package.json'))
  const baselineRequire = hasWorkspaceBaseline ? createRequire(join(root, 'package.json')) : require
  const entry = baselineRequire.resolve(`${hasWorkspaceBaseline ? 'vue-compat-min' : 'vue-compat-legacy'}/dist/vue.d.ts`)
  if (baselines.has(entry)) return baselines.get(entry)
  const { ScriptTarget } = require('typescript/ast')
  const { ModuleResolutionKind, SymbolFlags } = loadTypeScript7Sync()
  const snapshot = api.createSnapshot({
    createPrograms: [
      {
        rootFiles: [entry],
        compilerOptions: {
          moduleResolution: ModuleResolutionKind.Node10,
          target: ScriptTarget.ESNext,
          types: [],
          skipLibCheck: true,
        },
      },
    ],
  })
  try {
    const [program] = snapshot.operation.createdPrograms
    const { checker } = snapshot.getProject(program.id)
    const exports = new Map(
      checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry))).map((symbol) => {
        const name = symbol.name
        if (symbol.flags & SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol)
        return [
          name,
          Math.max(0, ...(symbol.declarations ?? []).map((node) => node.resolve()?.typeParameters?.length ?? 0)),
        ]
      }),
    )
    baselines.set(entry, exports)
    return exports
  } finally {
    snapshot.dispose()
  }
}

// These are type conveniences absent from 3.2.47, expressed using its public API.
// Runtime helpers are never shimmed by this declaration rewrite.
const conveniences = new Set([
  'PublicProps',
  'SlotsType',
  'AriaAttributes',
  'ShallowRef',
  'MaybeRef',
  'MaybeRefOrGetter',
  'ComponentProvideOptions',
  'GlobalDirectives',
  'Reactive',
  'ClassValue',
  'Attrs',
  'InputAutoCompleteAttribute',
  'InputTypeHTMLAttribute',
  'ReservedProps',
])
const convenienceSource = `import type { AllowedComponentProps, ComponentCustomProps, HTMLAttributes, Ref, VNodeProps } from 'vue'
export type PublicProps = VNodeProps & AllowedComponentProps & ComponentCustomProps
export type SlotsType<T extends Record<string, any> = Record<string, any>> = { readonly __slots?: T }
export type AriaAttributes = Pick<HTMLAttributes, Extract<keyof HTMLAttributes, \`aria-\${string}\`>>
export type ShallowRef<T = any> = Ref<T>
export type MaybeRef<T = any> = T | Ref<T>
export type MaybeRefOrGetter<T = any> = MaybeRef<T> | (() => T)
export type Reactive<T> = T extends object ? ReturnType<typeof import('vue').reactive<T>> : T
export type ClassValue = false | null | undefined | string | Record<string, any> | Array<ClassValue>
export type InputAutoCompleteAttribute = NonNullable<import('vue').InputHTMLAttributes['autocomplete']>
export type InputTypeHTMLAttribute = NonNullable<import('vue').InputHTMLAttributes['type']>
export type ReservedProps = Pick<VNodeProps, 'key' | 'ref'> & { ref_for?: boolean; ref_key?: string }
export type Attrs = import('vue').ComponentPublicInstance['$attrs']
export type ComponentProvideOptions = Record<string | symbol, unknown> | (() => Record<string | symbol, unknown>)
export interface GlobalDirectives {}
`

export function downlevelVueDeclarations(packageDirectory, outputDirectory, api) {
  const root = resolve(packageDirectory, outputDirectory)
  const exports = baseline(api, packageDirectory)
  const files = []
  const collect = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name)
      if (entry.isDirectory()) collect(file)
      else if (/\.d\.(?:ts|cts|mts)$/.test(entry.name) && entry.name !== 'vue-compat.d.ts') files.push(file)
    }
  }
  collect(root)
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    if (!/['"]vue['"]/.test(text)) continue
    writeFileSync(file, rewriteDeclaration(api, file, text, root, exports))
  }
  writeFileSync(join(root, 'vue-compat.d.ts'), convenienceSource)
}

function rewriteDeclaration(api, file, text, root, exports) {
  const {
    isArrayTypeNode,
    isExportAssignment,
    isExportDeclaration,
    isIdentifier,
    isIndexedAccessTypeNode,
    isImportDeclaration,
    isImportTypeNode,
    isIntersectionTypeNode,
    isLiteralTypeNode,
    isNamedExports,
    isNamedImports,
    isNamespaceImport,
    isOptionalTypeNode,
    isQualifiedName,
    isTypeOperatorNode,
    isTypeReferenceNode,
    isUnionTypeNode,
    isVariableStatement,
  } = require('typescript/ast')
  const { getTrailingCommentRanges } = require('typescript/ast/scanner')
  const lease = api.createSourceFile(file, text)
  try {
    const ast = lease.sourceFile
    const nodeText = (node) => text.slice(node.getStart(ast), node.end)
    // Vue language tools can append an empty synthetic component to a
    // script-only SFC which already forwards its implementation's default.
    // The forwarded declaration is the component's full public contract.
    if (file.endsWith('.vue.d.ts') && ast.statements.length === 4) {
      const [forward, component, alias, assignment] = ast.statements
      if (
        isExportDeclaration(forward) &&
        forward.moduleSpecifier &&
        forward.exportClause &&
        isNamedExports(forward.exportClause) &&
        forward.exportClause.elements.some((item) => item.name.text === 'default') &&
        isVariableStatement(component) &&
        component.declarationList.declarations[0]?.name.text === '__VLS_export' &&
        isVariableStatement(alias) &&
        alias.declarationList.declarations[0]?.type?.getText(ast) === 'typeof __VLS_export' &&
        isExportAssignment(assignment) &&
        assignment.expression.getText(ast) === alias.declarationList.declarations[0].name.getText(ast)
      ) {
        return nodeText(forward) + '\n'
      }
    }
    const imports = new Map()
    const namespaces = new Set()
    for (const node of ast.statements)
      if (isImportDeclaration(node) && node.moduleSpecifier.text === 'vue') {
        const bindings = node.importClause?.namedBindings
        if (bindings && isNamedImports(bindings))
          for (const item of bindings.elements) imports.set(item.name.text, (item.propertyName ?? item.name).text)
        if (bindings && isNamespaceImport(bindings)) namespaces.add(bindings.name.text)
      }
    let helper = relative(dirname(file), join(root, 'vue-compat')).replaceAll('\\', '/')
    if (!helper.startsWith('.')) helper = `./${helper}`
    const nameOf = (node) => {
      if (
        isImportTypeNode(node) &&
        isLiteralTypeNode(node.argument) &&
        node.argument.literal.text === 'vue' &&
        node.qualifier &&
        isIdentifier(node.qualifier)
      )
        return node.qualifier.text
      if (isTypeReferenceNode(node)) {
        if (isIdentifier(node.typeName)) return imports.get(node.typeName.text)
        if (
          isQualifiedName(node.typeName) &&
          isIdentifier(node.typeName.left) &&
          namespaces.has(node.typeName.left.text)
        )
          return node.typeName.right.text
      }
    }
    const edits = []
    const trailingEnd = (position) => getTrailingCommentRanges(text, position)?.at(-1)?.end ?? position
    function render(node) {
      const nested = []
      visit(node, nested)
      const end = nameOf(node) ? node.end : trailingEnd(node.end)
      const newline = end > node.end && /[\r\n]/.test(text[end] ?? '') ? '\n' : ''
      return applyEdits(text, nested, node.pos, end) + newline
    }

    function visit(node, edits) {
      const name = nameOf(node)
      if (!name) {
        node.forEachChild((child) => {
          visit(child, edits)
        })
        return
      }
      const target = name === 'CreateComponentPublicInstanceWithMixins' ? 'CreateComponentPublicInstance' : name
      const slots =
        name === 'DefineComponent' || name === 'CreateComponentPublicInstanceWithMixins'
          ? node.typeArguments?.[12]
          : undefined
      const args = target === name ? node.typeArguments : node.typeArguments?.slice(0, 11)
      let replacement
      if (exports.has(target)) {
        replacement = (node.isTypeOf ? 'typeof ' : '') + `import("vue").${target}`
        const retained = args?.slice(0, exports.get(target))
        if (retained?.length) replacement += `<${retained.map(render).join(', ')}>`
      } else if (conveniences.has(target)) {
        replacement = `import(${JSON.stringify(helper)}).${target}`
        if (args?.length) replacement += `<${args.map(render).join(', ')}>`
      } else {
        throw new Error(`${file}: cannot downlevel unknown Vue type ${target}; choose a 3.2-compatible public type`)
      }

      // Vue 3.2 represents consumer slot inference as an instance intersection.
      if (slots && nameOf(slots) === 'SlotsType' && slots.typeArguments?.[0]) {
        const exposed = `{\n$slots: ${render(slots.typeArguments[0])};\n}`
        replacement += name === 'DefineComponent' ? ` & {\nnew (): ${exposed};\n}` : ` & ${exposed}`
        const parent = node.parent
        if (
          isArrayTypeNode(parent) ||
          isTypeOperatorNode(parent) ||
          isOptionalTypeNode(parent) ||
          isIntersectionTypeNode(parent) ||
          isUnionTypeNode(parent) ||
          (isIndexedAccessTypeNode(parent) && parent.objectType === node)
        )
          replacement = `(${replacement})`
      }
      const trivia = text.slice(node.pos, node.getStart(ast)).replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, '')
      edits.push({ start: node.pos, end: node.end, replacement: trivia + replacement })
    }

    for (const node of ast.statements) {
      const clause = isImportDeclaration(node) && node.moduleSpecifier.text === 'vue' && node.importClause
      const bindings = clause?.namedBindings
      if (bindings && isNamedImports(bindings)) {
        const retained = bindings.elements.filter((item) => exports.has((item.propertyName ?? item.name).text))
        if (!retained.length && !clause.name) {
          const start = node.pos === 0 ? 0 : trailingEnd(node.pos)
          edits.push({ start, end: trailingEnd(node.end), replacement: '' })
        } else if (retained.length !== bindings.elements.length || bindings.elements.hasTrailingComma) {
          const replacement = `{${retained.map((item) => text.slice(item.pos, item.end)).join(',')}}`
          edits.push({ start: bindings.getStart(ast), end: bindings.end, replacement })
        }
      } else {
        visit(node, edits)
      }
    }

    // Match the legacy output's omission of detached comments at EOF.
    const end = ast.statements.length ? trailingEnd(ast.endOfFileToken.pos) : 0
    return referenceDirectives(ast) + formatDeclaration(api, file, applyEdits(text, edits, 0, end))
  } finally {
    lease.dispose()
  }
}

function referenceDirectives(source) {
  const { ModuleKind } = loadTypeScript7Sync()
  let output = ''
  for (const [kind, directives] of [
    ['path', source.referencedFiles],
    ['types', source.typeReferenceDirectives],
    ['lib', source.libReferenceDirectives],
  ]) {
    for (const directive of directives) {
      const mode = directive.resolutionMode === ModuleKind.ESNext ? 'import' : 'require'
      const resolution = directive.resolutionMode ? `resolution-mode="${mode}" ` : ''
      const preserve = directive.preserve ? 'preserve="true" ' : ''
      output += `/// <reference ${kind}="${directive.fileName}" ${resolution}${preserve}/>\n`
    }
  }
  return output
}

function formatDeclaration(api, file, content) {
  // Preserve the declaration formatting produced by the previous printer.
  // TS7's printer misplaces comments after multibyte characters. Parse an
  // ASCII copy for formatting, then restore the original characters.
  let marker = '__VUE_DECLARATION_CHAR_'
  while (content.includes(marker)) marker += '_'
  const characters = []
  const ascii = content.replace(/[^\x00-\x7f\s]+/gu, (value) => {
    characters.push(value)
    return `${marker}${characters.length - 1}__`
  })
  const rewritten = api.createSourceFile(file, ascii)
  try {
    return api.printer
      .printFile(rewritten.sourceFile)
      .replace(new RegExp(`${marker}(\\d+)__`, 'g'), (_, i) => characters[i])
  } finally {
    rewritten.dispose()
  }
}

function applyEdits(text, edits, start = 0, end = text.length) {
  let result = ''
  for (const edit of edits.sort((a, b) => a.start - b.start)) {
    result += text.slice(start, edit.start) + edit.replacement
    start = edit.end
  }
  return result + text.slice(start, end)
}
