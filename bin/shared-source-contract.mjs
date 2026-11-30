import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isStringLiteral } from 'typescript/ast'
import { getLeadingCommentRanges, getTrailingCommentRanges } from 'typescript/ast/scanner'
import { API } from 'typescript/sync'

const api = new API()
const workspace = fileURLToPath(new URL('../../', import.meta.url))

/** Keep declarations and type-only exports; normalize formatting, comments and brand diagnostics only. */
export function canonicalSharedSource(source) {
  const text = source.replaceAll('Cedar [', 'Maple [')
  const filename = resolve('shared.ts')
  const snapshot = api.createSnapshot({
    fileSystem: { kind: 'full', files: { [filename]: text } },
    createPrograms: [{ rootFiles: [filename], compilerOptions: { noLib: true, noResolve: true, types: [] } }],
  })
  try {
    const [program] = snapshot.operation.createdPrograms
    const diagnostics = program.getSyntacticDiagnostics()
    assert.deepEqual(diagnostics, [])
    const ast = program.getSourceFile(filename)
    const edits = []
    const comments = new Map()
    function visit(node) {
      for (const comment of [
        ...(getLeadingCommentRanges(text, node.pos) ?? []),
        ...(getTrailingCommentRanges(text, node.pos) ?? []),
        ...(getTrailingCommentRanges(text, node.end) ?? []),
      ]) {
        comments.set(comment.pos, comment.end)
      }
      if (isStringLiteral(node)) {
        const replacement = JSON.stringify(node.text)
        edits.push({ start: node.getStart(ast), end: node.end, replacement })
      }
      node.forEachChild(visit)
    }
    visit(ast)
    for (const [start, end] of comments) {
      // Keep line breaks and token separation while removing comment text.
      edits.push({ start, end, replacement: text.slice(start, end).replace(/[^\r\n\u2028\u2029]/g, ' ') })
    }
    let rewritten = text
    for (const { start, end, replacement } of edits.sort((a, b) => a.start - b.start || a.end - b.end).reverse()) {
      rewritten = rewritten.slice(0, start) + replacement + rewritten.slice(end)
    }
    const lease = api.createSourceFile(filename, rewritten)
    try {
      return api.printer.printFile(lease.sourceFile)
    } finally {
      lease.dispose()
    }
  } finally {
    snapshot.dispose()
  }
}

export function assertSharedSourcePair(left, right, name = 'shared source') {
  assert.equal(canonicalSharedSource(left), canonicalSharedSource(right), `Shared runtime/type drift: ${name}`)
}

export function checkSharedSourceContract() {
  const cedar = resolve(workspace, 'cedar-design-web/packages/shared')
  const maple = resolve(workspace, 'maple-design-mobile/packages/shared')
  const inventory = (root) => {
    const files = []
    function walk(dir, prefix = '') {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const name = prefix + entry.name
        if (entry.isDirectory()) walk(resolve(dir, entry.name), name + '/')
        else if (/\.[cm]?[jt]sx?$/.test(entry.name)) files.push(name)
      }
    }
    walk(resolve(root, 'src'))
    return files.sort()
  }
  const files = inventory(cedar)
  assert.deepEqual(files, inventory(maple), 'Shared source inventory drift; do not exclude unmatched modules')
  for (const file of files) {
    assertSharedSourcePair(
      readFileSync(resolve(cedar, 'src', file), 'utf8'),
      readFileSync(resolve(maple, 'src', file), 'utf8'),
      file,
    )
  }
  assert.equal(
    readFileSync(resolve(cedar, 'THIRD_PARTY_NOTICES'), 'utf8'),
    readFileSync(resolve(maple, 'THIRD_PARTY_NOTICES'), 'utf8'),
  )
  return files.length
}
