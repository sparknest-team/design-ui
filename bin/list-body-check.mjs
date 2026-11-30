import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  getChildren,
  isBlock,
  isIfStatement,
  isImportDeclaration,
  isNamedImports,
  isParenthesizedExpression,
  SyntaxKind,
} from 'typescript/ast'
import { API, ScriptKind } from 'typescript/sync'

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
  ['list/list.vue', 'list/List.vue'],
  ['list/list-item.vue', 'list/ListItem.vue'],
  ...['props.ts', 'style/index.less', 'style/list.less', 'style/appearance.less', '__tests__/body.spec.js'].map(
    (file) => ['list/' + file, 'list/' + file],
  ),
  ...['bounded-scroll', 'virtual-navigation'].map((name) => [
    'list/__demos__/' + name + '.vue',
    'list/example/demos/' + name + '.vue',
  ]),
]
function normalize(source) {
  return source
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
      isIfStatement(node.parent)
    )
      return visit(node.statements[0])
    if ([SyntaxKind.CommaToken, SyntaxKind.SemicolonToken, SyntaxKind.EndOfFileToken].includes(node.kind))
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
      const path = node.moduleSpecifier.text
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
  if (file.endsWith('.vue')) {
    const { descriptor, errors } = parse(source, { filename: 'contract.vue' })
    assert.equal(errors.length, 0, file)
    assert.equal(descriptor.styles.length, 0, 'Component styles must stay in style entries')
    const result = compileTemplate({
      source: descriptor.template?.content || '',
      filename: 'contract.vue',
      id: 'contract',
      compilerOptions: { comments: false },
    })
    assert.equal(result.errors.length, 0, file)
    return (
      script(descriptor.scriptSetup?.content || descriptor.script?.content || '') +
      transformSync(result.code, { loader: 'js', minify: true }).code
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
for (const repo of ['cedar-design-web/packages/ui', 'maple-design-mobile/packages/ui']) {
  const filename = resolve(root, repo, 'src/list/style/index.less')
  const { css } = await less.render(readFileSync(filename, 'utf8'), { filename })
  assert.ok(css.includes('list__content'), 'Compiled list content selectors')
  assert.ok(css.includes('list--split'), 'Compiled list split selectors')
}
const errors = []
for (const [cedar, maple] of pairs) {
  const left = canonical(readFileSync(resolve(root, 'cedar-design-web/packages/ui/src', cedar), 'utf8'), cedar)
  const right = canonical(readFileSync(resolve(root, 'maple-design-mobile/packages/ui/src', maple), 'utf8'), maple)
  if (left !== right) {
    const index = [...left].findIndex((char, i) => char !== right[i])
    errors.push(
      cedar +
        ' <> ' +
        maple +
        '\n  Cedar: ' +
        left.slice(Math.max(0, index - 80), index + 160) +
        '\n  Maple: ' +
        right.slice(Math.max(0, index - 80), index + 160),
    )
  }
}
if (errors.length) {
  console.error('List body drift:\n' + errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(
    'List body: ' +
      pairs.length +
      ' independent SFC/Props/style/test/Demo pairs verified, including public TypeScript declarations.',
  )
  const keys = (dir) =>
    [
      ...readFileSync(resolve(root, dir, 'src/list/style/token.less'), 'utf8').matchAll(
        /--(?:c|mp)-list-([a-z0-9-]+):/g,
      ),
    ]
      .map((match) => match[1])
      .sort()
  assert.deepEqual(
    keys('cedar-design-web/packages/ui'),
    keys('maple-design-mobile/packages/ui'),
    'Public List token suffixes',
  )
  console.log(
    'Public List tokens: ' +
      keys('cedar-design-web/packages/ui').length +
      ' identical suffixes with independent platform defaults.',
  )
  console.log(
    'Explicit exclusions: local rendering/scrollbar adapters, public Token defaults and install/index entry protocols. These remain independent and do not imply whole-directory same source.',
  )
}
