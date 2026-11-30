import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { ScriptTarget } from 'typescript/ast'
import { API, ModuleKind, ModuleResolutionKind } from 'typescript/sync'
import { downlevelVueDeclarations } from '../src/vue-declarations.mjs'

const require = createRequire(import.meta.url)
const api = new API()
after(() => api.close())

function transformedArguments(root) {
  const output = join(root, 'types')
  mkdirSync(output)
  const file = join(output, 'entry.d.ts')
  writeFileSync(
    file,
    `export type Example = import('vue').ComponentOptionsBase<{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}>`,
  )
  downlevelVueDeclarations(root, output, api)
  const lease = api.createSourceFile(file, readFileSync(file, 'utf8'))
  try {
    return lease.sourceFile.statements[0].type.typeArguments.length
  } finally {
    lease.dispose()
  }
}

test('standalone declaration conversion uses the pinned Vue 3.2.0 baseline', () => {
  const root = mkdtempSync(join(tmpdir(), 'vue-declarations-standalone-'))
  try {
    assert.equal(transformedArguments(root), 10)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a workspace baseline takes precedence over the standalone fallback', () => {
  const root = mkdtempSync(join(tmpdir(), 'vue-declarations-workspace-'))
  try {
    const baseline = join(root, 'node_modules/vue-compat-min')
    mkdirSync(join(baseline, 'dist'), { recursive: true })
    writeFileSync(join(baseline, 'package.json'), '{"name":"vue-compat-min"}')
    writeFileSync(
      join(baseline, 'dist/vue.d.ts'),
      'export type ComponentOptionsBase<A,B,C,D,E,F,G,H,I,J,K,L> = unknown',
    )
    writeFileSync(join(root, 'package.json'), '{}')
    assert.equal(transformedArguments(root), 12)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('standalone compatibility types do not introduce Vue 3.2.0 declaration errors', () => {
  const root = mkdtempSync(join(tmpdir(), 'vue-declarations-consumer-'))
  try {
    mkdirSync(join(root, 'node_modules'), { recursive: true })
    symlinkSync(join(require.resolve('vue-compat-legacy/package.json'), '..'), join(root, 'node_modules/vue'), 'dir')
    const output = join(root, 'types')
    mkdirSync(output)
    writeFileSync(
      join(output, 'entry.d.ts'),
      `export type State = import('vue').Reactive<{ count: import('vue').Ref<number> }>
export type Input = import('vue').ShallowRef<string>`,
    )
    downlevelVueDeclarations(root, output, api)
    const control = join(root, 'control.ts')
    const consumer = join(root, 'consumer.ts')
    writeFileSync(control, "import type { Ref } from 'vue'; export type Value = Ref<string>\n")
    writeFileSync(
      consumer,
      "import type { State, Input } from './types/entry'; declare const state: State; declare const input: Input; const count: number = state.count; const value: string = input.value; void [count, value]\n",
    )
    const options = {
      strict: true,
      noEmit: true,
      skipLibCheck: false,
      types: [],
      target: ScriptTarget.ES2022,
      module: ModuleKind.ESNext,
      moduleResolution: ModuleResolutionKind.Node10,
    }
    const diagnostics = (file) => {
      const program = api.createProgram([file], options)
      try {
        return [
          ...program.getProgramDiagnostics(),
          ...program.getGlobalDiagnostics(),
          ...program.getSyntacticDiagnostics(),
          ...program.getSemanticDiagnostics(),
        ]
          .map((item) => `${item.fileName}:${item.code}:${item.text}`)
          .sort()
      } finally {
        program.dispose()
      }
    }
    // Reject any diagnostics introduced beyond Vue's own baseline diagnostics.
    assert.deepEqual(diagnostics(consumer), diagnostics(control))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('matches the Vue 3.2 output bytes for slots, nested Vue types and comments', () => {
  const root = mkdtempSync(join(tmpdir(), 'vue-declarations-bytes-'))
  try {
    const file = join(root, 'entry.d.ts')
    const args = Array(12).fill('{}').join(', ')
    writeFileSync(
      file,
      `/// <reference types='node'/>
import type { SlotsType } from 'vue';
/** 插槽 😀 */
export type Item = import('vue').CreateComponentPublicInstanceWithMixins<${args}, SlotsType<{ default: () => import('vue').VNode }>>[];
/** Detached comment. */
`,
    )
    downlevelVueDeclarations(root, root, api)
    assert.equal(
      readFileSync(file, 'utf8'),
      `/// <reference types="node" />
/** 插槽 😀 */
export type Item = (import("vue").CreateComponentPublicInstance<${Array(11).fill('{}').join(', ')}> & {
    $slots: {
        default: () => import("vue").VNode;
    };
})[];
`,
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
