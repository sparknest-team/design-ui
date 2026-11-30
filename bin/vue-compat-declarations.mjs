import { API } from 'typescript/sync'
import { downlevelVueDeclarations } from '../packages/ui-build/src/vue-declarations.mjs'

const root = process.cwd()
const api = new API()
try {
  downlevelVueDeclarations(root, process.argv[2] ?? 'lib', api)
} finally {
  await api.close()
}
