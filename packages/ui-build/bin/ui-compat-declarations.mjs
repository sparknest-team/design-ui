#!/usr/bin/env node
import { API } from 'typescript/sync'
import { downlevelVueDeclarations } from '../src/vue-declarations.mjs'

const api = new API()
try {
  downlevelVueDeclarations(process.cwd(), process.argv[2] ?? 'lib', api)
} finally {
  await api.close()
}
