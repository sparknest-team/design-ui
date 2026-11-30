import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ScriptTarget } from 'typescript/ast'
import { API, JsxEmit, ModuleResolutionKind, SymbolFlags } from 'typescript/sync'

// Read-only inventory of actual public runtime Props exports, including child components.
// A name-set difference is not evidence of a semantic mismatch or missing implementation.

const api = new API()
const workspace = fileURLToPath(new URL('../../', import.meta.url))
function inventory(relative) {
  const root = path.join(workspace, relative, 'src')
  const entry = path.join(root, 'index.ts')
  const program = api.createProgram([{ uri: pathToFileURL(entry).href }], {
    moduleResolution: ModuleResolutionKind.Node10,
    target: ScriptTarget.ESNext,
    jsx: JsxEmit.Preserve,
    skipLibCheck: true,
    allowSyntheticDefaultImports: true,
  })
  try {
    const checker = program.project.checker
    const module = checker.getSymbolAtLocation(program.getSourceFile(entry))
    const result = new Map()
    for (const exported of checker.getExportsOfModule(module)) {
      if (!/^[a-z].*Props$/.test(exported.name)) continue
      const symbol = exported.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
      const declaration = symbol.valueDeclaration?.resolve()
      if (!declaration) continue
      const type = checker.getTypeOfSymbolAtLocation(symbol, declaration)
      const props = checker
        .getPropertiesOfType(type)
        .map((prop) => prop.name)
        .sort()
      result.set(exported.name, { props, source: path.relative(root, declaration.getSourceFile().fileName) })
    }
    return result
  } finally {
    program.dispose()
  }
}
const cedar = inventory('cedar-design-web/packages/ui')
const maple = inventory('maple-design-mobile/packages/ui')
const shared = [...cedar.keys()].filter((name) => maple.has(name)).sort()
const cell = (values) => (values.length ? values.map((value) => '`' + value + '`').join(', ') : '—')
const lines = [
  '# 公共 Props 导出集合复核',
  '',
  '由 api-contract-inventory.mjs 从两库根入口追踪 TypeScript 符号生成（含子组件）。',
  '仅比较实际公开运行时 Props 的键，不把工具目录当组件，也不据此声称事件、插槽、方法或行为完全相同。',
  '已批准且实施的语义迁移见 api-alignment-plan.md；剩余集合差异是后续能力规划清单，不自动求并集。',
  '',
  `Cedar：${cedar.size} 个 Props 导出；Maple：${maple.size} 个；同名可比较：${shared.length} 个。`,
  '',
  '| Props | Cedar / Maple 键数量 | 仅 Cedar | 仅 Maple |',
  '| --- | --- | --- | --- |',
]
for (const name of shared) {
  const a = cedar.get(name).props,
    b = maple.get(name).props
  lines.push(
    `| ${name} | ${a.length} / ${b.length} | ${cell(a.filter((key) => !b.includes(key)))} | ${cell(b.filter((key) => !a.includes(key)))} |`,
  )
}
for (const [name, own, other] of [
  ['Cedar', cedar, maple],
  ['Maple', maple, cedar],
]) {
  lines.push(
    '',
    `## 仅 ${name} 根入口存在的 Props 导出`,
    '',
    cell([...own.keys()].filter((key) => !other.has(key)).sort()),
  )
}
const output = lines.join('\n') + '\n'
if (process.argv.includes('--write')) {
  for (const relative of ['audits/api-props-inventory.md', 'audits/component-reuse-props.md']) {
    fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', relative), output)
  }
  console.log(`Updated Props inventory: ${cedar.size} Cedar / ${maple.size} Maple / ${shared.length} shared`)
} else {
  console.log(output)
}
