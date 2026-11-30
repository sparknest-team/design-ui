import assert from 'node:assert/strict'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ScriptTarget } from 'typescript/ast'
import { API, JsxEmit, ModuleResolutionKind, SymbolFlags } from 'typescript/sync'

const api = new API()
const workspace = fileURLToPath(new URL('../../', import.meta.url))

function publicProps(relative, exportName) {
  const entry = path.join(workspace, relative, 'src/index.ts')
  const program = api.createProgram([{ uri: pathToFileURL(entry).href }], {
    moduleResolution: ModuleResolutionKind.Node10,
    target: ScriptTarget.ESNext,
    jsx: JsxEmit.Preserve,
    skipLibCheck: true,
    allowSyntheticDefaultImports: true,
  })
  try {
    const checker = program.project.checker
    const source = program.getSourceFile(entry)
    const module = checker.getSymbolAtLocation(source)
    const exported = checker.getExportsOfModule(module).find((symbol) => symbol.name === exportName)
    assert(exported, `${relative} does not export ${exportName}`)
    const symbol = exported.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
    assert(symbol.valueDeclaration, `${exportName} is not a runtime export`)
    return new Set(
      checker
        .getPropertiesOfType(checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration.resolve()))
        .map((property) => property.name),
    )
  } finally {
    program.dispose()
  }
}

const libraries = {
  cedar: 'cedar-design-web/packages/ui',
  maple: 'maple-design-mobile/packages/ui',
}
const requiredFormProps = [
  'model',
  'layout',
  'disabled',
  'readonly',
  'size',
  'rules',
  'scrollToError',
  'scrollToErrorOffsetY',
]
const forbiddenInputProps = ['isForceFocusingEffect', 'isForceErrorEffect', 'placeholderFocusColor']
const requiredInputProps = [
  'modelValue',
  'modelModifiers',
  'defaultValue',
  'type',
  'ariaLabel',
  'maxLength',
  'readonly',
  'autofocus',
  'enterkeyhint',
  'inputAttrs',
  'error',
  'size',
  'variant',
  'placeholder',
  'disabled',
  'clearable',
  'showWordLimit',
  'wordLength',
  'wordSlice',
]

for (const [name, relative] of Object.entries(libraries)) {
  const form = publicProps(relative, 'formProps')
  const input = publicProps(relative, 'inputProps')
  assert.deepEqual(
    requiredInputProps.filter((property) => !input.has(property)),
    [],
    `${name} Input misses shared control props`,
  )
  assert.deepEqual(
    requiredFormProps.filter((property) => !form.has(property)),
    [],
    `${name} Form misses shared control props`,
  )
  assert.deepEqual(
    forbiddenInputProps.filter((property) => input.has(property)),
    [],
    `${name} Input exposes internal state props`,
  )
}

console.log('Form control contract passed for Cedar and Maple.')
