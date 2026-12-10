// Keep one authored copy of each shared check. Only these consumer entry points,
// their helpers and their catalog data are included in the public tarballs.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const packages = {
  'ui-build': {
    bin: [
      'api-naming-check',
      'case-paths-check',
      'check-major-release',
      'ci-toolchain-check',
      'copied-source-normalization',
      'eval-harness',
      'package-check',
      'publish-metadata-check',
      'published-environment-check',
      'runtime-dependency-check',
      'runtime-dependency-graph',
      'spec-check',
      'vue-compat-check',
      'vue-compat-consumer',
    ],
    configs: ['api-naming'],
  },
  'vuepress-plugins': {
    bin: [
      'api-document-structure',
      'clean-public-component-docs',
      'css-document-structure',
      'group-demo-sections',
      'normalize-api-headings',
      'public-docs-check',
      'public-documentation-policy',
      'typography-api',
    ],
    browser: [
      'actions',
      'compatibility',
      'contracts',
      'demo-control',
      'engine-input.test',
      'evidence',
      'inventory',
      'matrix',
      'native-acceptance',
      'navigation',
      'navigation-gate',
      'reading-direction-catalog/geometry',
      'runner',
      'snapshot',
      'table-capabilities',
      'touch',
    ],
    configs: [
      'demo-groups',
      'demo-groups.maple',
      'native-browser-targets',
      'public-component-current-usage',
      'public-component-docs-review',
      'typography-api',
    ],
  },
}
const name = process.argv[2]
if (!Object.hasOwn(packages, name)) throw new Error('Unknown package: ' + name)
const target = resolve(root, 'packages', name, 'quality')
rmSync(target, { recursive: true, force: true })
for (const [directory, names] of Object.entries(packages[name])) {
  for (const entry of names) {
    const file = directory + '/' + entry + (directory === 'configs' ? '.json' : '.mjs')
    const output = resolve(target, file)
    mkdirSync(dirname(output), { recursive: true })
    copyFileSync(resolve(root, file), output)
  }
}
