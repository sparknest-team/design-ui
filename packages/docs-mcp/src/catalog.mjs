import { createReferenceCatalog as createBaseCatalog } from './core/catalog.mjs'

export function createReferenceCatalog(sites, options = {}) {
  return createBaseCatalog(sites, {
    frameworkLabel: 'Vue',
    packageSuffix: '-vue',
    exampleExtensions: ['.vue', '.tsx', '.jsx'],
    ...options,
  })
}
