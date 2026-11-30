import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  getChildren,
  isArrowFunction,
  isBlock,
  isForOfStatement,
  isFunctionDeclaration,
  isIfStatement,
  isImportDeclaration,
  isNamedImports,
  isParenthesizedExpression,
  isVariableStatement,
  SyntaxKind,
} from 'typescript/ast'
import { API, ScriptKind } from 'typescript/sync'
import { normalizeCopiedTypeScript } from './copied-source-normalization.mjs'

using api = new API()
const root = fileURLToPath(new URL('../../', import.meta.url))
const require = createRequire(resolve(root, 'cedar-design-web/packages/ui/package.json'))
const less = require('less')
const { parse, compileTemplate } = require('@vue/compiler-sfc')
const esRequire = createRequire(
  resolve(root, 'maple-design-mobile/node_modules/.pnpm/node_modules/esbuild/package.json'),
)
const { transformSync } = esRequire('esbuild')
const pairs = [
  ...['types.ts', 'result.ts', 'FieldSelect.vue'].map((file) => ['search/' + file, 'search/' + file]),
  ['search/__demos__/controlled-fields.vue', 'search/example/demos/fields.vue'],
]
function normalize(source) {
  return source
    .replaceAll('../_utils/empty-value', '../utils/empty-value')
    .replaceAll('@cedar-design/ui-vue', '@maple-design/ui-vue')
    .replaceAll('c-input__', 'mp-input__')
    .replace("default: 'round'", "default: 'square'")
    .replaceAll('c-list', 'mp-list')
    .replaceAll('../_utils/global-config', '../utils/components')
    .replaceAll('../_utils/constant', '../utils/constants')
    .replaceAll('../_utils/size-length', '../utils/size-length')
    .replaceAll('--c-', '--mp-')
    .replaceAll('.c-', '.mp-')
    .replaceAll('<c-', '<mp-')
    .replaceAll('</c-', '</mp-')
    .replaceAll('./Radio.vue', './radio.vue')
    .replaceAll('./Checkbox.vue', './checkbox.vue')
    .replaceAll('./RadioGroup.vue', './radio-group.vue')
    .replaceAll('./CheckboxGroup.vue', './checkbox-group.vue')
    .replace(/\bDirection\b/g, 'Orientation')
}
function tokens(source) {
  using astLease = api.createSourceFile('contract.ts', source, { scriptKind: ScriptKind.TS })
  const ast = astLease.sourceFile
  const visit = (node) => {
    if ([SyntaxKind.OpenParenToken, SyntaxKind.CloseParenToken].includes(node.kind) && isArrowFunction(node.parent))
      return undefined
    if (isParenthesizedExpression(node)) return visit(node.expression)
    // ESLint adds braces around a single non-declaring statement; no lexical scope is introduced.
    if (
      isBlock(node) &&
      node.statements.length === 1 &&
      [
        SyntaxKind.ExpressionStatement,
        SyntaxKind.ReturnStatement,
        SyntaxKind.ThrowStatement,
        SyntaxKind.BreakStatement,
        SyntaxKind.ContinueStatement,
      ].includes(node.statements[0].kind) &&
      (isIfStatement(node.parent) || isForOfStatement(node.parent))
    )
      return visit(node.statements[0])
    if (
      [SyntaxKind.EmptyStatement, SyntaxKind.CommaToken, SyntaxKind.SemicolonToken, SyntaxKind.EndOfFileToken].includes(
        node.kind,
      )
    )
      return undefined
    const children = getChildren(node, ast)
      .map(visit)
      .filter((value) => value !== undefined)
    if (children.length) return [node.kind, children]
    return [node.kind, typeof node.text === 'string' ? node.text : node.getText(ast)]
  }
  return JSON.stringify(visit(ast))
}
function script(source) {
  source = normalize(source)
  const fileName = '/contract.ts'
  using snapshot = api.createSnapshot({
    fileSystem: { kind: 'layer', files: { [fileName]: source } },
    createPrograms: [
      {
        rootFiles: [{ uri: pathToFileURL(fileName).href }],
        compilerOptions: { noLib: true, noResolve: true, types: [] },
      },
    ],
  })
  const [program] = snapshot.operation.createdPrograms
  assert.equal(program.getSyntacticDiagnostics().length, 0, 'TypeScript syntax must parse')
  const ast = program.getSourceFile(fileName)
  const imports = []
  const statements = []
  for (const node of ast.statements) {
    if (isImportDeclaration(node)) {
      const path =
        node.moduleSpecifier.text === '../_utils/vue-compat' ? '../utils/vue-compat' : node.moduleSpecifier.text
      const clause = node.importClause
      if (!clause) imports.push([path, 'side-effect'])
      else {
        const type = clause.isTypeOnly ? 'type' : 'value'
        if (clause.name) imports.push([path, type, 'default', clause.name.text])
        const named = clause.namedBindings
        if (named && isNamedImports(named)) {
          for (const entry of named.elements)
            imports.push([
              path,
              entry.isTypeOnly ? 'type' : type,
              entry.propertyName?.text || entry.name.text,
              entry.name.text,
            ])
        } else if (named) imports.push([path, type, '*', named.name.text])
      }
    } else statements.push(node.getText(ast))
  }
  return (
    JSON.stringify(imports.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))) +
    tokens(statements.join('\n'))
  )
}
function canonical(source, file) {
  source = normalize(source)
  if (file === 'search/__demos__/native-form.vue') {
    source = source.replace('from "../../__demos__/locale"', 'from "../../../__demos__/locale"')
  }
  if (file.endsWith('.vue')) {
    const { descriptor, errors } = parse(source, { filename: 'contract.vue' })
    assert.equal(errors.length, 0, file)
    const result = compileTemplate({
      source: descriptor.template?.content || '',
      filename: 'contract.vue',
      id: 'contract',
      compilerOptions: { comments: false },
    })
    assert.equal(result.errors.length, 0, file)
    return (
      script(descriptor.scriptSetup?.content || descriptor.script?.content || '') +
      normalizeCopiedTypeScript(result.code, transformSync, 'js')
    )
  }
  if (file.endsWith('.less'))
    return source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '')
      .replace(/\s+/g, '')
      .replaceAll('"', "'")
  return script(source)
}

const roots = ['cedar-design-web/packages/ui', 'maple-design-mobile/packages/ui']
for (const [cedar, maple] of pairs) {
  const left = canonical(readFileSync(resolve(root, roots[0], 'src', cedar), 'utf8'), cedar)
  const right = canonical(readFileSync(resolve(root, roots[1], 'src', maple), 'utf8'), maple)
  if (left !== right) {
    const index = [...left].findIndex((char, i) => char !== right[i])
    throw new Error(
      'Search drift: ' +
        cedar +
        '\nCedar: ' +
        left.slice(Math.max(0, index - 90), index + 140) +
        '\nMaple: ' +
        right.slice(Math.max(0, index - 90), index + 140),
    )
  }
}
// History presentation is platform-specific. Keep comparing the shared model and action logic.
const sharedMethods = [
  'updateValue',
  'getRecentSearches',
  'getResult',
  'handleHistorySelect',
  'handleFieldChange',
  'handleAction',
]
function sharedControl(repo) {
  const path = resolve(root, repo, 'src/search/use-search-control.ts')
  using astLease = api.createSourceFile(path, readFileSync(path, 'utf8'), { scriptKind: ScriptKind.TS })
  const ast = astLease.sourceFile
  const control = ast.statements.find((node) => isFunctionDeclaration(node) && node.name?.text === 'useSearchControl')
  return sharedMethods.map((name) => {
    const method = control?.body.statements.find((node) => isFunctionDeclaration(node) && node.name?.text === name)
    assert.ok(method, name)
    return tokens(method.getText(ast))
  })
}
assert.deepEqual(sharedControl(roots[0]), sharedControl(roots[1]), 'Shared keyword, field model and action logic')
function sharedProps(repo) {
  const path = resolve(root, repo, 'src/search/props.ts')
  using astLease = api.createSourceFile(path, normalize(readFileSync(path, 'utf8')), { scriptKind: ScriptKind.TS })
  const ast = astLease.sourceFile
  const declaration = ast.statements
    .filter(isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .find((node) => node.name.getText(ast) === 'searchProps')
  return declaration.initializer.properties
    .filter((property) => !['editMode', 'shape'].includes(property.name?.getText(ast)))
    .map((property) => tokens('const props = {' + property.getText(ast) + '}'))
}
assert.deepEqual(sharedProps(roots[0]), sharedProps(roots[1]), 'Shared Search props')
const suffixes = []
for (const [index, repo] of roots.entries()) {
  const props = readFileSync(resolve(root, repo, 'src/search/props.ts'), 'utf8')
  const presentation = props.match(
    /editMode:\s*\{\s*type: String as PropType<SearchEditMode>,\s*default: ['"](direct|popup)['"]/,
  )?.[1]
  const shape = props.match(/shape:\s*\{[\s\S]*?default: ['"](square|round)['"]/)?.[1]
  if (index === 0) {
    assert.match(props, /editMode:\s*inputProps\.editMode\b/, 'Cedar Search shares Input editing modes')
  } else {
    assert.equal(presentation, 'direct', 'Maple Search defaults to direct editing')
  }
  assert.doesNotMatch(props, /\b(?:presentation|historyPopup)\s*:/, 'Removed boolean presentation API must not return')
  assert.equal(shape, index === 0 ? 'square' : 'round', 'Declared platform shape default')
}
for (const repo of roots) {
  const filename = resolve(root, repo, 'src/search/style/index.less')
  const { css } = await less.render(readFileSync(filename, 'utf8'), { filename })
  assert.ok(css.includes('search__history-item'))
  const tokens = readFileSync(resolve(root, repo, 'src/search/style/token.less'), 'utf8')
  suffixes.push([...tokens.matchAll(/--(?:c|mp)-search-([a-z0-9-]+):/g)].map((match) => match[1]).sort())
  const source = readFileSync(
    resolve(root, repo, repo === roots[0] ? 'src/search/search.vue' : 'src/search/Search.vue'),
    'utf8',
  )
  const { descriptor } = parse(source)
  assert.ok(descriptor.scriptSetup, 'Main component must use script setup')
  assert.ok(source.includes('useSearchControl(props, emit,'), 'Main component consumes the local control')
}
assert.deepEqual(suffixes[0], suffixes[1], 'Public token suffixes')
console.log(
  'Search shared types, field selector, controlled model, actions and tokens verified. Cedar uses Input editing modes; Maple supports direct and popup.',
)
