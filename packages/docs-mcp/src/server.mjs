import packageInfo from '../package.json' with { type: 'json' }
import { createReferenceCatalog } from './catalog.mjs'
import { startDocsMcpServer } from './core/server.mjs'

await startDocsMcpServer({
  sites: process.argv.slice(2),
  version: packageInfo.version,
  frameworkLabel: 'Vue',
  createCatalog: createReferenceCatalog,
})
