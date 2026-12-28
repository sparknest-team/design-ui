import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'

const require = createRequire(import.meta.url)

// Keep each module format's declaration graph in the corresponding TS module mode.
// The caller provides its TS7 API instance for parsing the generated declarations.
export function writeDualDeclarations(root, api) {
  if (typeof api?.createProgram !== 'function' || typeof api.createSnapshot !== 'function') {
    throw new Error(
      'TypeScript compiler API is required to generate dual declarations; pass an API from typescript/sync',
    )
  }
  root = resolve(root)
  const files = []
  function collect(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = join(directory, entry.name)
      if (entry.isDirectory()) collect(file)
      else if (entry.isFile() && entry.name.endsWith('.d.ts')) files.push(file)
    }
  }
  collect(root)
  if (!files.length) return
  const program = api.createProgram(files, { noResolve: true, noLib: true, types: [] })
  let outputs
  try {
    outputs = declarationOutputs(root, files, program)
  } finally {
    program.dispose()
  }
  for (const [file, text] of outputs) {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
}

function declarationOutputs(root, files, program) {
  const {
    isExportDeclaration,
    isExternalModuleReference,
    isImportDeclaration,
    isImportEqualsDeclaration,
    isImportTypeNode,
    isLiteralTypeNode,
    isStringLiteral,
  } = require('typescript/ast')
  const contents = new Set(files)
  const outputs = []
  for (const file of files) {
    const source = program.getSourceFile(file)
    if (!source || program.getSyntacticDiagnostics(file).length) throw new Error(`Cannot parse declaration: ${file}`)
    const text = readFileSync(file, 'utf8')
    // The program strips the BOM when reading from disk.
    const bomLength = text.startsWith('\uFEFF') ? 1 : 0
    const edits = []
    function add(literal) {
      if (!literal || !isStringLiteral(literal) || !literal.text.startsWith('.')) return
      if (/\.(?:less|css|scss|sass|json|svg)$/.test(literal.text)) return
      let specifier = literal.text.replace(/\.(?:d\.)?[cm]?js$/, '')
      let target = resolve(dirname(file), specifier)
      if (!contents.has(`${target}.d.ts`) && existsSync(target) && statSync(target).isDirectory()) {
        target = join(target, 'index')
        specifier = specifier === '.' ? './index' : `${specifier}/index`
      }
      if (!contents.has(`${target}.d.ts`)) {
        throw new Error(`Unresolved declaration ${literal.text} in ${relative(root, file)}`)
      }
      edits.push({ start: literal.getStart(source) + bomLength + 1, end: literal.end + bomLength - 1, specifier })
    }
    function visit(node) {
      if (isImportDeclaration(node) || isExportDeclaration(node)) add(node.moduleSpecifier)
      else if (isImportTypeNode(node) && isLiteralTypeNode(node.argument)) add(node.argument.literal)
      else if (isImportEqualsDeclaration(node) && isExternalModuleReference(node.moduleReference)) {
        add(node.moduleReference.expression)
      }
      node.forEachChild(visit)
    }
    visit(source)
    edits.sort((a, b) => b.start - a.start)
    for (const [suffix, extension] of [
      ['.d.ts', 'js'],
      ['.d.cts', 'cjs'],
    ]) {
      let result = text
      for (const edit of edits) {
        result = result.slice(0, edit.start) + `${edit.specifier}.${extension}` + result.slice(edit.end)
      }
      outputs.push([file.slice(0, -'.d.ts'.length) + suffix, result])
    }
  }
  return outputs
}
