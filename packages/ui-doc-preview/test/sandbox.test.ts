import { describe, expect, it } from 'vitest'
import {
  buildImportMap,
  buildPlaygroundShareUrl,
  buildTypeScriptModuleUrls,
  buildVueCompilerUrls,
  buildVueSandboxHtml,
  clearPackageVersionCache,
  clearPlaygroundNetworkCache,
  decodePlaygroundState,
  DEFAULT_CN_ENDPOINTS,
  detectPlaygroundNetwork,
  encodePlaygroundState,
  extractBareSpecifiers,
  fetchNpmPackageVersions,
  filterPackageVersions,
  isLocalPlaygroundOrigin,
  PLAYGROUND_HASH_PREFIX,
} from '../src/core/sandbox'

describe('playground sandbox core (vue)', () => {
  it('encodes and decodes Unicode code and version matrix in URL hash', () => {
    const state = {
      code: '<script setup lang="ts">\nconst msg = "复现 ✓"\n</script>\n<template><c-button>{{ msg }}</c-button></template>',
      uiVersion: '1.7.5',
      frameworkVersion: '3.4.38',
      tsVersion: '5.6.3',
      theme: 'dark' as const,
      dir: 'rtl' as const,
      locale: 'zh-CN' as const,
    }
    const token = encodePlaygroundState(state)
    const decoded = decodePlaygroundState('#' + PLAYGROUND_HASH_PREFIX + token)
    expect(decoded).toEqual(state)
    expect(decodePlaygroundState('#other=123')).toBeUndefined()
    expect(decodePlaygroundState('#playground=!!!invalid')).toBeUndefined()

    const shareUrl = buildPlaygroundShareUrl('https://docs.example/zh-CN/components/button/', state)
    const parsed = new URL(shareUrl)
    expect(parsed.searchParams.get('mode')).toBe('edit')
    expect(parsed.searchParams.get('dir')).toBe('rtl')
    expect(decodePlaygroundState(parsed.hash)).toEqual(state)
  })

  it('sorts semver descending and respects minimum version and prerelease fallback', () => {
    expect(
      filterPackageVersions(['3.2.47', '3.5.13', '3.4.38', '3.5.0-beta.1', '3.3.13'], {
        minMajor: 3,
        minMinor: 3,
      }),
    ).toEqual(['3.5.13', '3.4.38', '3.3.13'])

    expect(
      filterPackageVersions(['0.1.0-alpha.0', '0.1.0-alpha.2', '0.1.0-alpha.1']),
    ).toEqual(['0.1.0-alpha.2', '0.1.0-alpha.1', '0.1.0-alpha.0'])
  })

  it('extracts third-party bare specifiers and builds pinned Vue import map + srcdoc html', () => {
    const code = `import { ref } from 'vue'
import dayjs from 'dayjs'
import { Button } from '@cedar-design/ui-vue'
import localHelper from './helper'`
    expect(extractBareSpecifiers(code)).toEqual(['vue', 'dayjs', '@cedar-design/ui-vue'])

    const config = {
      framework: 'vue' as const,
      packageName: '@cedar-design/ui-vue',
      currentVersion: '1.7.5',
      iconsVersion: '1.7.5',
      frameworkVersion: '3.5.46',
    }
    const map = buildImportMap(
      config,
      { uiVersion: '1.6.0', frameworkVersion: '3.4.38' },
      code + "\nimport '@cedar-design/ui-vue/style'\nimport IconCheck from '@cedar-design/icons-vue/icon-check'",
    )
    expect(map.imports.vue).toBe('https://esm.sh/vue@3.4.38')
    expect(map.imports['@cedar-design/ui-vue']).toBe('https://esm.sh/@cedar-design/ui-vue@1.6.0?external=vue')
    expect(map.imports['@cedar-design/icons-vue/icon-check']).toBe(
      'https://esm.sh/@cedar-design/icons-vue@1.6.0/icon-check?external=vue',
    )
    expect(map.imports['@cedar-design/ui-vue/style']).toMatch(/^data:text\/javascript,/)
    for (const [k, v] of Object.entries(map.imports)) {
      if (k.endsWith('/')) expect(v.endsWith('/')).toBe(true)
    }
    expect(map.imports.dayjs).toBe('https://esm.sh/dayjs')

    const html = buildVueSandboxHtml({
      config,
      state: {
        code,
        uiVersion: '1.6.0',
        frameworkVersion: '3.4.38',
        tsVersion: '5.7.3',
        theme: 'dark',
        dir: 'rtl',
        locale: 'en-US',
      },
      compiledCode: 'export default { template: "<c-button>Hi</c-button>" }',
      extraCss: '.demo { color: red; } </style>',
    })
    expect(html).toContain('cedar-theme="dark"')
    expect(html).toContain('dir="rtl"')
    expect(html).toContain('lang="en-US"')
    expect(html).toContain('<script type="importmap">')
    expect(html).toContain('https://esm.sh/vue@3.4.38')
    expect(html).toContain('https://esm.sh/@cedar-design/ui-vue@1.6.0?external=vue')
    expect(html).toContain('<\\/style>')
    expect(html).toContain('onerror=')
  })

  it('prefers global endpoints when reachable and falls back to CN mirrors per channel', async () => {
    clearPlaygroundNetworkCache()
    const probedUrls: string[] = []
    const globalResult = await detectPlaygroundNetwork({
      mode: 'auto',
      probe: async (url) => {
        probedUrls.push(url)
        return true
      },
    })
    expect(probedUrls).toContain('https://registry.npmjs.org/ms/latest')
    expect(probedUrls).not.toContain('https://registry.npmjs.org/-/ping')
    expect(globalResult.region).toBe('global')
    expect(globalResult.registryBase).toBe('https://registry.npmjs.org')
    expect(globalResult.cdnBase).toBe('https://cdn.jsdelivr.net/npm')
    expect(globalResult.esmBase).toBe('https://esm.sh')
    expect(globalResult.esmStrategy).toBe('esm-sh')

    const cnResult = await detectPlaygroundNetwork({
      mode: 'auto',
      probe: async (url) => url.includes('fastly.jsdelivr.net'),
    })
    expect(cnResult.region).toBe('cn')
    expect(cnResult.registryBase).toBe('https://registry.npmmirror.com')
    expect(cnResult.cdnBase).toBe('https://fastly.jsdelivr.net/npm')
    expect(cnResult.esmStrategy).toBe('cdn-esm')
    expect(cnResult.channels).toEqual({ registry: 'cn', cdn: 'cn', esm: 'cn' })

    const customProxy = await detectPlaygroundNetwork({
      mode: 'auto',
      custom: { cnEsmBase: 'https://esm.mirror.example' },
      probe: async (url) => url.includes('unpkg.com'),
    })
    expect(customProxy.region).toBe('cn')
    expect(customProxy.cdnBase).toBe('https://unpkg.com')
    expect(customProxy.esmBase).toBe('https://esm.mirror.example')
    expect(customProxy.esmStrategy).toBe('esm-sh')

    const cnMap = buildImportMap(
      {
        framework: 'vue',
        packageName: '@cedar-design/ui-vue',
        currentVersion: '1.7.5',
        iconsVersion: '1.7.5',
        frameworkVersion: '3.5.46',
      },
      { uiVersion: '1.6.0', frameworkVersion: '3.4.38' },
      "import dayjs from 'dayjs'",
      {},
      DEFAULT_CN_ENDPOINTS,
    )
    expect(cnMap.imports.vue).toBe('https://fastly.jsdelivr.net/npm/vue@3.4.38/+esm')
    expect(cnMap.imports['@cedar-design/ui-vue']).toBe('https://fastly.jsdelivr.net/npm/@cedar-design/ui-vue@1.6.0/+esm')
    expect(cnMap.imports.dayjs).toBe('https://fastly.jsdelivr.net/npm/dayjs/+esm')
    expect(cnMap.imports['https://fastly.jsdelivr.net/npm/decimal.js@10.6.0/+esm']).toMatch(
      /^data:text\/javascript;base64,/,
    )

    const cnHtml = buildVueSandboxHtml({
      config: {
        framework: 'vue',
        packageName: '@cedar-design/ui-vue',
        currentVersion: '1.8.0',
        iconsVersion: '1.8.0',
        frameworkVersion: '3.5.46',
      },
      state: {
        code: '<template><c-button>OK</c-button></template>',
        uiVersion: '1.8.0',
        frameworkVersion: '3.5.46',
        tsVersion: 'auto',
        theme: 'light',
        dir: 'ltr',
        locale: 'zh-CN',
      },
      compiledCode: 'export default {}',
      endpoints: DEFAULT_CN_ENDPOINTS,
      knownFrameworkVersions: ['3.5.47', '3.5.46', '3.4.38'],
    })
    expect(cnHtml).toContain(
      '"https://fastly.jsdelivr.net/npm/vue@3.5.47/+esm": "https://fastly.jsdelivr.net/npm/vue@3.5.46/+esm"',
    )

    expect(buildVueCompilerUrls('3.5.13', DEFAULT_CN_ENDPOINTS)[0]).toBe(
      'https://fastly.jsdelivr.net/npm/@vue/compiler-sfc@3.5.13/dist/compiler-sfc.esm-browser.js',
    )
    expect(buildTypeScriptModuleUrls('5.8.3', DEFAULT_CN_ENDPOINTS)[0]).toBe(
      'https://fastly.jsdelivr.net/npm/typescript@5.8.3/+esm',
    )
  })

  it('falls back to npmmirror when primary npm registry fails', async () => {
    clearPackageVersionCache()
    const origFetch = globalThis.fetch
    const calls: string[] = []
    globalThis.fetch = (async (input: string | URL) => {
      const url = String(input)
      calls.push(url)
      if (url.startsWith('https://registry.npmjs.org')) {
        throw new Error('network timeout')
      }
      return new Response(JSON.stringify({ versions: { '3.5.13': {}, '3.4.38': {}, '3.2.0': {} } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof fetch
    try {
      const versions = await fetchNpmPackageVersions('vue', {
        minMajor: 3,
        minMinor: 3,
        fallback: ['3.5.0'],
      })
      expect(versions).toEqual(['3.5.13', '3.4.38'])
      expect(calls[0]).toContain('registry.npmjs.org/vue')
      expect(calls[1]).toContain('registry.npmmirror.com/vue')
    } finally {
      globalThis.fetch = origFetch
      clearPackageVersionCache()
    }
  })

  it('distinguishes local development origins from deployed production hostnames', () => {
    expect(isLocalPlaygroundOrigin('localhost')).toBe(true)
    expect(isLocalPlaygroundOrigin('127.0.0.1')).toBe(true)
    expect(isLocalPlaygroundOrigin('[::1]')).toBe(true)
    expect(isLocalPlaygroundOrigin('::1')).toBe(true)
    expect(isLocalPlaygroundOrigin('cedar.local')).toBe(true)
    expect(isLocalPlaygroundOrigin('www.cedar.show')).toBe(false)
    expect(isLocalPlaygroundOrigin('cedar.show')).toBe(false)
    expect(isLocalPlaygroundOrigin('maple.show')).toBe(false)
    expect(isLocalPlaygroundOrigin('www.maple.show')).toBe(false)
    expect(isLocalPlaygroundOrigin('')).toBe(false)
  })
})
