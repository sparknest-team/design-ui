import { describe, expect, it } from 'vitest'
import {
  buildImportMap,
  buildPlaygroundShareUrl,
  buildVueSandboxHtml,
  decodePlaygroundState,
  encodePlaygroundState,
  extractBareSpecifiers,
  filterPackageVersions,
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
    const map = buildImportMap(config, { uiVersion: '1.6.0', frameworkVersion: '3.4.38' }, code)
    expect(map.imports.vue).toBe('https://esm.sh/vue@3.4.38')
    expect(map.imports['@cedar-design/ui-vue']).toBe('https://esm.sh/@cedar-design/ui-vue@1.6.0?external=vue')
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
  })
})
