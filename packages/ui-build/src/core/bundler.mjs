import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'vite'
import { browserTargets } from './browser-targets.mjs'
import { libraryDefines } from './environment.mjs'
import { externalMatcher } from './styles.mjs'

export async function buildModules(config, entries, format, outDir, extension, plugins) {
  const root = resolve(config.root)
  await build({
    root,
    configFile: false,
    define: libraryDefines(format),
    logLevel: 'warn',
    plugins,
    build: {
      target: config.jsTarget ?? [...browserTargets],
      cssTarget: [...browserTargets],
      copyPublicDir: false,
      emptyOutDir: false,
      minify: false,
      outDir,
      rolldownOptions: {
        input: entries,
        external: externalMatcher(config.external),
        preserveEntrySignatures: 'strict',
        output: {
          format,
          preserveModules: true,
          preserveModulesRoot: resolve(root, config.sourceDir),
          entryFileNames: `[name].${extension}`,
          exports: 'named',
        },
      },
    },
  })
}

export async function buildBundle(config, format, outDir, fileName, plugins) {
  const root = resolve(config.root)
  await build({
    root,
    configFile: false,
    define: libraryDefines(format),
    logLevel: 'warn',
    plugins,
    build: {
      target: config.jsTarget ?? [...browserTargets],
      cssTarget: [...browserTargets],
      copyPublicDir: false,
      emptyOutDir: false,
      minify: format === 'cjs' || (format === 'umd' && config.minifyUmd === true),
      outDir,
      lib: {
        entry: resolve(root, config.entry),
        name: config.globalName,
        formats: [format],
        fileName: () => fileName,
      },
      rolldownOptions: {
        external: externalMatcher(format === 'umd' ? config.umdExternal : config.external),
        output: { exports: 'named', globals: config.globals },
      },
    },
  })
}

export async function assertOutputs(config) {
  const root = resolve(config.root)
  const required = ['es/index.js', `es/${config.bundleName}.css`]
  if (config.bundleFormats.includes('es')) required.push(`es/${config.bundleName}.esm.js`)
  if (config.bundleFormats.includes('cjs')) required.push(`lib/${config.bundleName}.cjs`)
  if (config.bundleFormats.includes('umd')) required.push(`umd/${config.bundleName}.js`)
  if (config.emitTypes !== false) {
    required.push('types/index.d.ts', 'types/index.d.cts')
  }
  const missing = []
  for (const path of required) {
    try {
      await readFile(resolve(root, path))
    } catch {
      missing.push(path)
    }
  }
  if (missing.length) throw new Error(`Missing build outputs:\n${missing.join('\n')}`)
}
