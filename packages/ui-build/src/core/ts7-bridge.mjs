import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'

export function loadTypeScript7Sync() {
  const require = createRequire(import.meta.url)
  try {
    return require('typescript/sync')
  } catch (cause) {
    throw new Error('TypeScript 7 is required to load typescript/sync', { cause })
  }
}

const readFile = (f) => {
  try {
    return readFileSync(String(f).startsWith('file:') ? new URL(f) : f, 'utf8')
  } catch {
    return undefined
  }
}
const fileExists = (f) => {
  try {
    return statSync(String(f).startsWith('file:') ? new URL(f) : f).isFile()
  } catch {
    return false
  }
}
const directoryExists = (f) => {
  try {
    return statSync(String(f).startsWith('file:') ? new URL(f) : f).isDirectory()
  } catch {
    return false
  }
}

const sys = {
  useCaseSensitiveFileNames: true,
  newLine: '\n',
  fileExists,
  readFile,
  directoryExists,
  getCurrentDirectory: () => process.cwd(),
  getDirectories: (f) => {
    try {
      return readdirSync(f, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    } catch {
      return []
    }
  },
  realpath: (f) => {
    try {
      return realpathSync(f)
    } catch {
      return f
    }
  },
}

function findConfigFile(searchPath, existsFn = fileExists) {
  let dir = resolve(searchPath)
  try {
    if (statSync(dir).isFile()) dir = dirname(dir)
  } catch {
    /* noop */
  }
  for (;;) {
    for (const name of ['tsconfig.json', 'jsconfig.json']) {
      const candidate = join(dir, name)
      if (existsFn(candidate)) return candidate
    }
    const parent = dirname(dir)
    if (parent === dir || !parent) return undefined
    dir = parent
  }
}

// The compiler only needs these seven TypeScript capabilities.
export function createTypeScript7Adapter() {
  const { API } = loadTypeScript7Sync()
  const api = new API()
  return {
    versionMajorMinor: '7.1',
    sys,
    findConfigFile,
    readConfigFile: (configPath) => api.readConfigFile(configPath),
    parseJsonConfigFileContent: (json, _host, basePath, _existing, configPath) =>
      api.parseJsonConfigFileContent(json, configPath ? { configFileName: configPath } : { configDirectory: basePath }),
    createModuleResolutionCache: (_cwd, _canonicalName, compilerOptions) => ({
      resolver: api.createModuleResolver(compilerOptions ?? {}),
    }),
    resolveModuleName: (moduleName, containingFile, compilerOptions, _fs, cache) => {
      if (cache) return cache.resolver.resolveModuleName(moduleName, dirname(containingFile))
      const resolver = api.createModuleResolver(compilerOptions ?? {})
      try {
        return resolver.resolveModuleName(moduleName, dirname(containingFile))
      } finally {
        resolver.dispose()
      }
    },
  }
}
