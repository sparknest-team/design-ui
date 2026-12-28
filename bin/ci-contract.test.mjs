import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const workspace = fileURLToPath(new URL('../../', import.meta.url))
const repositories = ['cedar-design-web', 'maple-design-mobile']

for (const repo of repositories) {
  test(`${repo}: clean CI uses sibling repositories and the complete quality entry`, () => {
    const root = resolve(workspace, repo)
    const workflow = readFileSync(resolve(root, '.github/workflows/quality.yml'), 'utf8')
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
    const { scripts } = manifest
    const packaged = scripts['check:published-environment']?.startsWith('ui-build-check ')
    for (const directory of packaged ? repositories : [...repositories, 'design-ui']) {
      assert.match(workflow, new RegExp(`path: ${directory}\\s`), `${directory} must be a sibling checkout`)
    }
    assert.match(workflow, new RegExp(`working-directory: ${repo}\\s`))
    assert.match(workflow, new RegExp(`node-version-file: ${repo}/\\.nvmrc\\s`))
    const version = readFileSync(resolve(root, '.nvmrc'), 'utf8').trim()
    assert.equal(version, '26.13.1')
    assert.equal(readFileSync(resolve(root, '.node-version'), 'utf8').trim(), version)
    assert.equal(manifest.volta.node, version)
    assert.equal(manifest.engines.node, `>=${version}`)
    assert.ok(readFileSync(resolve(root, '.npmrc'), 'utf8').split('\n').includes(`use-node-version=${version}`))
    // Derive the package manager version from the repository's own pin instead of hardcoding it:
    // the three declarations (packageManager / volta / engines) must agree with the workflow.
    const pnpmVersion = manifest.packageManager.split('@')[1].split('+')[0]
    assert.match(workflow, new RegExp(`version: ${pnpmVersion.replace(/\./g, '\\.')}\\s`))
    assert.equal(manifest.volta.pnpm, pnpmVersion)
    assert.equal(manifest.engines.pnpm, `>=${pnpmVersion}`)
    if (packaged) {
      assert.doesNotMatch(workflow, /working-directory: design-ui|node \.\.\/design-ui\//)
      for (const check of ['ci-toolchain-check', 'case-paths-check']) {
        assert.ok(workflow.includes('pnpm exec ui-build-check ' + check))
      }
    } else {
      assert.equal((workflow.match(/install --frozen-lockfile/g) ?? []).length, 3)
      assert.match(
        workflow,
        repo === 'cedar-design-web'
          ? /npm exec --yes --package=.*packageManager\.split.* -- pnpm install --frozen-lockfile\s+working-directory: design-ui/
          : /corepack pnpm install --frozen-lockfile\s+working-directory: design-ui/,
      )
      assert.match(workflow, /- run: pnpm quality\s/)
      assert.match(workflow, /shared-source-contract\.test\.mjs/)
      assert.match(workflow, /ci-contract\.test\.mjs/)
      assert.match(workflow, /- run: node \.\.\/design-ui\/bin\/ci-toolchain-check\.mjs/)
      assert.match(workflow, /ci-toolchain-check\.test\.mjs/)
      assert.match(workflow, /ui-build\/test\/environment\.test\.mjs/)
      assert.match(workflow, /- run: node \.\.\/design-ui\/bin\/case-paths-check\.mjs/)
      assert.match(workflow, /case-paths-check\.test\.mjs/)
    }
    assert.doesNotMatch(workflow, /continue-on-error|--no-frozen-lockfile|\|\| true/)
    for (const gate of [
      'check:runtime-dependencies',
      'check:shared',
      'check:vue-compat:source',
      'check:vue-compat',
      'spec:check',
      'typecheck',
      'test',
      'check:cli',
      'package:check',
      'check:published-environment',
      'check:doc-pipeline',
    ]) {
      assert.ok(scripts.quality.split(' && ').includes(`pnpm ${gate}`), `${gate} must run in quality`)
    }
    assert.ok(scripts.quality.indexOf('pnpm check:vue-compat:source') < scripts.quality.indexOf('pnpm build:lib'))
    assert.ok(scripts.quality.indexOf('pnpm build:lib') < scripts.quality.indexOf('pnpm check:vue-compat &&'))
    const interaction = scripts['quality:interaction'].split(' && ')
    for (const gate of ['check:docs-theme', 'check:docs-components']) {
      assert.ok(
        interaction.includes('pnpm build:doc') &&
          interaction.indexOf('pnpm build:doc') < interaction.indexOf('pnpm ' + gate),
      )
    }
    assert.match(scripts['check:compatibility'], /^ui-docs-check matrix (cedar|maple)$/)
    assert.match(workflow, /run: pnpm quality:fast\s/)
    assert.match(workflow, /- run: pnpm quality\s/)
    assert.ok(scripts.quality.indexOf('pnpm check:doc-pipeline') < scripts.quality.indexOf('pnpm build:doc'))
    assert.equal(scripts['check:docs-theme'], 'node --test scripts/browser/docs-theme.test.mjs')
    assert.equal(scripts['check:docs-components'], 'node --test scripts/browser/components.test.mjs')
    if (!packaged) {
      assert.match(workflow, /browser\/inventory\.test\.mjs/)
      assert.match(workflow, /browser\/navigation\.test\.mjs/)
    }
    const browserEntry = readFileSync(resolve(root, 'scripts/browser/components.test.mjs'), 'utf8')
    assert.match(browserEntry, /defineProductionNavigationTests\(/)
    assert.match(workflow, /actions\/upload-artifact@v4/)
    if (repo === 'cedar-design-web') {
      assert.ok(scripts.quality.includes('pnpm lint &&'))
      assert.ok(scripts.quality.includes('pnpm build:lib &&'))
      assert.ok(scripts.quality.includes('pnpm build:doc &&'))
      assert.ok(scripts.quality.indexOf('pnpm build:lib') < scripts.quality.indexOf('pnpm typecheck'))
      assert.ok(scripts.quality.indexOf('pnpm build:lib') < scripts.quality.indexOf('pnpm test &&'))
      assert.ok(scripts['build:lib'].includes('pnpm build:presets &&'))
      const ui = JSON.parse(readFileSync(resolve(root, 'packages/ui/package.json'), 'utf8'))
      const viteConfig = resolve(root, 'packages/ui/vite.docs.config.mts')
      if (existsSync(viteConfig)) {
        assert.match(ui.scripts['build:doc'], /node --max-old-space-size=6144 .*vite\.js build --configLoader native --config vite\.docs\.config\.mts/)
        const docsConfig = readFileSync(viteConfig, 'utf8')
        assert.match(docsConfig, /preprocessorMaxWorkers:\s*0\s*,/)
        assert.match(docsConfig, /api:\s*'modern-compiler'/)
      } else {
        assert.match(ui.scripts['build:doc'], /node --max-old-space-size=6144 .*vuepress.* build docs --dest dist/)
        const docsConfig = readFileSync(resolve(root, 'packages/ui/docs/.vuepress/config.ts'), 'utf8')
        assert.match(docsConfig, /preprocessorMaxWorkers:\s*2\s*,/)
        assert.match(docsConfig, /api:\s*'modern-compiler'/)
      }
    } else {
      for (const gate of [
        'build:lib',
        'build:doc',
        'lint:check',
        'check:dev-boundary',
        'check:test-collection',
        'check:doc-pipeline',
        'check:source-normalization',
        'check:icon-bundle',
        'check:component-bundle',
      ]) {
        assert.ok(scripts.quality.split(' && ').includes(`pnpm ${gate}`), `${gate} must run in quality`)
      }
    }
  })
}
