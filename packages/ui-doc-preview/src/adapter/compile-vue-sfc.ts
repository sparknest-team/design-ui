import {
  buildVueCompilerUrls,
  DEFAULT_GLOBAL_ENDPOINTS,
  importModuleWithTimeout,
  transpileTypeScript,
  type PlaygroundNetworkEndpoints,
} from '../core/sandbox'

export interface VueSfcCompilerLike {
  parse(source: string, options?: { filename?: string }): {
    descriptor: {
      filename: string
      source: string
      template: { content: string; lang?: string } | null
      script: { content: string; lang?: string } | null
      scriptSetup: { content: string; lang?: string } | null
      styles: Array<{ content: string; scoped?: boolean; lang?: string }>
    }
    errors: Array<Error | string>
  }
  compileScript(
    descriptor: unknown,
    options: {
      id: string
      inlineTemplate?: boolean
      isProd?: boolean
      templateOptions?: Record<string, unknown>
    },
  ): { content: string; bindings?: Record<string, unknown> }
  compileTemplate(options: {
    source: string
    filename: string
    id: string
    scoped?: boolean
    isProd?: boolean
    compilerOptions?: Record<string, unknown>
  }): { code: string; errors: Array<Error | string> }
  compileStyle(options: {
    source: string
    filename: string
    id: string
    scoped?: boolean
  }): { code: string; errors: Array<Error | string> }
  rewriteDefault(input: string, as: string, parserPlugins?: string[]): string
}

export interface CompileVueSfcOptions {
  source: string
  filename?: string
  vueVersion: string
  fallbackVueVersion: string
  tsVersion: string
  moduleFormat: 'esm' | 'cjs'
  endpoints?: PlaygroundNetworkEndpoints
  loadLocalCompiler?: () => Promise<VueSfcCompilerLike>
}

export interface CompileVueSfcResult {
  code: string
  css: string
  diagnostics: string[]
}

const compilerCache = new Map<string, Promise<VueSfcCompilerLike>>()

async function loadVueCompiler(
  vueVersion: string,
  fallbackVueVersion: string,
  endpoints: PlaygroundNetworkEndpoints = DEFAULT_GLOBAL_ENDPOINTS,
  loadLocalCompiler?: () => Promise<VueSfcCompilerLike>,
): Promise<VueSfcCompilerLike> {
  if ((vueVersion === 'local' || vueVersion === fallbackVueVersion) && loadLocalCompiler) {
    return loadLocalCompiler()
  }
  const resolvedVersion = vueVersion === 'local' ? fallbackVueVersion : vueVersion
  const cached = compilerCache.get(resolvedVersion)
  if (cached) return cached
  const urls = buildVueCompilerUrls(resolvedVersion, endpoints)
  const pending = (async () => {
    let lastError: unknown
    for (const url of urls) {
      try {
        const mod = await importModuleWithTimeout<{ default?: VueSfcCompilerLike } & VueSfcCompilerLike>(url, 8000)
        const compiler = mod.default ?? mod
        if (compiler && typeof compiler.parse === 'function') {
          return compiler
        }
      } catch (cause) {
        lastError = cause
      }
    }
    compilerCache.delete(resolvedVersion)
    throw lastError instanceof Error ? lastError : new Error(`Failed to load @vue/compiler-sfc@${resolvedVersion}`)
  })()
  compilerCache.set(resolvedVersion, pending)
  return pending
}

export async function compileVueSfc(options: CompileVueSfcOptions): Promise<CompileVueSfcResult> {
  const filename = options.filename ?? 'App.vue'
  const endpoints = options.endpoints ?? DEFAULT_GLOBAL_ENDPOINTS
  const compiler = await loadVueCompiler(
    options.vueVersion,
    options.fallbackVueVersion,
    endpoints,
    options.loadLocalCompiler,
  )
  const { descriptor, errors } = compiler.parse(options.source, { filename })
  if (errors.length) {
    throw new Error(errors.map((e) => (e instanceof Error ? e.message : String(e))).join('\n'))
  }

  const id = 'pg-' + Math.abs(hashString(options.source)).toString(36)
  const hasScoped = descriptor.styles.some((style) => style.scoped)
  const scriptLang = descriptor.script?.lang
  const setupLang = descriptor.scriptSetup?.lang
  const isTS =
    scriptLang === 'ts' ||
    scriptLang === 'tsx' ||
    setupLang === 'ts' ||
    setupLang === 'tsx'
  const isJSX =
    scriptLang === 'jsx' ||
    scriptLang === 'tsx' ||
    setupLang === 'jsx' ||
    setupLang === 'tsx'
  const parserPlugins: string[] = []
  if (isTS) parserPlugins.push('typescript')
  if (isJSX) parserPlugins.push('jsx')
  const expressionPlugins = parserPlugins.length ? parserPlugins : undefined

  let jsCode = ''
  if (descriptor.script || descriptor.scriptSetup) {
    const compiledScript = compiler.compileScript(descriptor, {
      id,
      inlineTemplate: Boolean(descriptor.scriptSetup && descriptor.template),
      isProd: false,
      templateOptions: {
        scoped: hasScoped,
        compilerOptions: {
          expressionPlugins,
        },
      },
    })
    jsCode = compiler.rewriteDefault(compiledScript.content, '__sfc__', expressionPlugins)
    if (!descriptor.scriptSetup && descriptor.template) {
      const tpl = compiler.compileTemplate({
        source: descriptor.template.content,
        filename,
        id,
        scoped: hasScoped,
        isProd: false,
        compilerOptions: {
          bindingMetadata: compiledScript.bindings,
          expressionPlugins,
        },
      })
      if (tpl.errors.length) {
        throw new Error(tpl.errors.map((e) => (e instanceof Error ? e.message : String(e))).join('\n'))
      }
      jsCode += '\n' + tpl.code.replace(/\bexport function render\b/, 'function __render__')
      jsCode += '\n__sfc__.render = __render__'
    }
  } else if (descriptor.template) {
    const tpl = compiler.compileTemplate({
      source: descriptor.template.content,
      filename,
      id,
      scoped: hasScoped,
      isProd: false,
      compilerOptions: expressionPlugins ? { expressionPlugins } : undefined,
    })
    if (tpl.errors.length) {
      throw new Error(tpl.errors.map((e) => (e instanceof Error ? e.message : String(e))).join('\n'))
    }
    jsCode =
      tpl.code.replace(/\bexport function render\b/, 'function __render__') +
      '\nconst __sfc__ = { render: __render__ }'
  } else {
    throw new Error('Vue SFC must contain a <template> or <script> block.')
  }

  if (hasScoped) {
    jsCode += `\n__sfc__.__scopeId = "data-v-${id}"`
  }
  jsCode += '\nexport default __sfc__\n'

  const cssParts: string[] = []
  for (const style of descriptor.styles) {
    const compiled = compiler.compileStyle({
      source: style.content,
      filename,
      id: `data-v-${id}`,
      scoped: Boolean(style.scoped),
    })
    if (compiled.errors.length) {
      throw new Error(compiled.errors.map((e) => (e instanceof Error ? e.message : String(e))).join('\n'))
    }
    cssParts.push(compiled.code)
  }

  let diagnostics: string[] = []
  let outputCode = jsCode
  if (options.tsVersion !== 'auto') {
    const res = await transpileTypeScript(jsCode, {
      tsVersion: options.tsVersion,
      jsx: 'preserve',
      moduleFormat: options.moduleFormat,
      fileName: 'App.ts',
      endpoints,
    })
    outputCode = res.code
    diagnostics = res.diagnostics
  } else {
    const { transform } = await import('sucrase')
    const transforms: Array<'typescript' | 'jsx' | 'imports'> = []
    if (isTS) transforms.push('typescript')
    if (isJSX) transforms.push('jsx')
    if (options.moduleFormat === 'cjs') transforms.push('imports')
    if (transforms.length) {
      outputCode = transform(jsCode, {
        transforms,
        production: true,
        ...(isJSX ? { jsxPragma: 'h', jsxFragmentPragma: 'Fragment' } : {}),
      }).code
    }
  }

  return {
    code: outputCode,
    css: cssParts.join('\n'),
    diagnostics,
  }
}

function hashString(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0
  }
  return hash
}
