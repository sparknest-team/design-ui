import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import * as vueCompiler from 'vue/compiler-sfc'
import { assertOutputs, buildBundle, buildModules } from '../core/bundler.mjs'
import { collectModuleEntries } from '../core/module-entries.mjs'
import { assertNoBundlerHelpers, compileStyles, run, styleImportPlugin } from '../core/styles.mjs'
import { createTypeScript7Adapter, loadTypeScript7Sync } from '../core/ts7-bridge.mjs'
import { normalizeVueTypeFiles } from './normalize-vue-type-files.mjs'
import { writeDualDeclarations } from './dual-declarations.mjs'
import { downlevelVueDeclarations } from './vue-declarations.mjs'
import { compileVueSfcStyles, rewriteComponentStyleEntries } from './vue-styles.mjs'

let compilerTypeScript
try {
  compilerTypeScript = createTypeScript7Adapter()
} catch {
  // Leave Vue's default TypeScript loading in place.
}
if (compilerTypeScript) vueCompiler.registerTS?.(() => compilerTypeScript)

export function defineConfig(config) {
  return config
}

function ignoreVueStylePlugin() {
  return {
    name: 'loca-ignore-vue-style',
    transform(_code, id) {
      if (id.includes('type=style')) {
        return 'export default {}'
      }
    },
  }
}

function vueVitePlugins(config) {
  const require = createRequire(resolve(config.root, 'package.json'))
  let compiler = vueCompiler
  try {
    compiler = require('vue/compiler-sfc')
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND' && error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw error
  }
  if (compilerTypeScript) compiler.registerTS?.(() => compilerTypeScript)
  return [vue({ compiler }), vueJsx(), styleImportPlugin(), ...(config.vueSfcStyles ? [ignoreVueStylePlugin()] : [])]
}

export async function buildLibrary(userConfig) {
  if (process.env.NODE_ENV && process.env.NODE_ENV !== 'production') {
    throw new Error(
      'buildLibrary requires NODE_ENV=production (or unset); custom compile/test modes are not release builds',
    )
  }
  const config = {
    sourceDir: 'src',
    entry: 'src/index.ts',
    external: ['vue'],
    globals: { vue: 'Vue' },
    umdExternal: ['vue'],
    tsconfig: 'tsconfig.build.json',
    emitTypes: true,
    vueSfcStyles: false,
    bundleFormats: ['es', 'cjs', 'umd'],
    fullCssEntry: 'index.less',
    ...userConfig,
  }
  config.root = resolve(config.root ?? process.cwd())

  const cleanDirs = config.emitTypes === false ? ['es', 'lib', 'umd'] : ['es', 'lib', 'umd', 'types']
  for (const dir of cleanDirs) {
    await rm(resolve(config.root, dir), {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 100,
    })
  }

  const plugins = vueVitePlugins(config)
  const entries = await collectModuleEntries(config.root, config.sourceDir, config.entry)
  await buildModules(config, entries, 'es', 'es', 'js', plugins)
  await buildModules(config, entries, 'cjs', 'lib', 'cjs', plugins)
  await assertNoBundlerHelpers(config)
  if (config.bundleFormats.includes('es')) {
    await buildBundle(config, 'es', 'es', `${config.bundleName}.esm.js`, plugins)
  }
  if (config.bundleFormats.includes('cjs')) {
    await buildBundle(config, 'cjs', 'lib', `${config.bundleName}.cjs`, plugins)
  }
  if (config.bundleFormats.includes('umd')) {
    await buildBundle(config, 'umd', 'umd', `${config.bundleName}.js`, plugins)
  }
  await compileStyles(
    { ...config, outputs: ['es', 'lib', 'umd'] },
    config.vueSfcStyles
      ? {
          afterComponentStyles: async (cfg) => {
            await compileVueSfcStyles(cfg)
            await rewriteComponentStyleEntries(cfg)
          },
        }
      : undefined,
  )
  if (config.emitTypes !== false) {
    await run('tsc', ['--runExternalCode', '-p', config.tsconfig], config.root)
    const typesRoot = resolve(config.root, 'types')
    await normalizeVueTypeFiles(typesRoot)
    const { API } = loadTypeScript7Sync()
    const api = new API()
    try {
      if (existsSync(resolve(config.root, '../../node_modules/vue-compat-min/package.json'))) {
        downlevelVueDeclarations(config.root, 'types', api)
      }
      writeDualDeclarations(typesRoot, api)
    } finally {
      await api.close()
    }
  }

  await assertOutputs(config)
}
