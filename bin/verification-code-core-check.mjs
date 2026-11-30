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
const { parse, compileTemplate } = require('@vue/compiler-sfc')
const esRequire = createRequire(
  resolve(root, 'maple-design-mobile/node_modules/.pnpm/node_modules/esbuild/package.json'),
)
const { transformSync } = esRequire('esbuild')
const pairs = [
  ['verification-code/verification-code.vue', 'verification-code/VerificationCode.vue'],
  ...[
    'props.ts',
    'types.ts',
    'style/index.less',
    'style/token.less',
    'style/index.ts',
    '__tests__/body-contract.spec.js',
    '__tests__/focus-selection.spec.ts',
    '__tests__/commit-finish.spec.ts',
    '__tests__/commit-lifecycle.spec.ts',
    '__tests__/public-contract.spec.ts',
  ].map((file) => ['verification-code/' + file, 'verification-code/' + file]),
  ...['basic', 'formatting', 'appearance', 'states'].map((file) => [
    'verification-code/__demos__/' + file + '.vue',
    'verification-code/example/demos/' + file + '.vue',
  ]),
]
function normalize(source) {
  return source
    .replaceAll('../_utils/empty-value', '../utils/empty-value')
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
  // Registered policy: Cedar exposes OTP autofill on cell 1; Maple keeps all cells off.
  if (file === 'verification-code/verification-code.vue') {
    const policy = /autocomplete:\s*index === 0 \? [\x27"]one-time-code[\x27"] : [\x27"]off[\x27"]/g
    assert.equal([...source.matchAll(policy)].length, 1, 'Cedar OTP autofill policy must remain explicit')
    source = source.replace(policy, "autocomplete: 'off'")
  } else if (file === 'verification-code/VerificationCode.vue') {
    assert.equal(
      [...source.matchAll(/autocomplete:\s*[\x27"]off[\x27"]/g)].length,
      1,
      'Maple autofill policy must remain explicit',
    )
  }
  if (file.endsWith('.vue')) {
    const { descriptor, errors } = parse(source, { filename: 'contract.vue' })
    assert.equal(errors.length, 0, file)
    if (!file.includes('__demos__') && !file.includes('/demos/'))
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
      transformSync(result.code, { loader: 'ts', minify: true }).code +
      descriptor.styles.map((style) => style.content.replace(/\s+/g, '')).join('')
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
  console.error('VerificationCode body drift:\n' + errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(
    'VerificationCode: ' +
      pairs.length +
      ' independent SFC/props/types/style/test/demo pairs verified, including public TypeScript declarations.',
  )
  console.log(
    'Explicit exclusions: local Form adapters and install/index entry protocols. These remain independent and do not imply whole-directory same source.',
  )
}
