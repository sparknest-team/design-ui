// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import * as vueSfcCompiler from 'vue/compiler-sfc'
import { compileVueSfc, type VueSfcCompilerLike } from '../src/adapter/compile-vue-sfc'
import PlaygroundSelect from '../src/adapter/PlaygroundSelect.vue'
import { createPlaygroundProject, vuePlaygroundUrl } from '../src/adapter/playground-vue'

describe.each(['cedar', 'maple'])('%s online editor', (platform) => {
  it('opens the language-specific entry and preserves relative companion files', async () => {
    const source = '<script setup>import Child from "./nested/Child.vue"</script><template><Child /></template>'
    const name = `@${platform}-design/ui-vue`
    const entry = 'demo/src/button/example/demo.en-US.vue'
    const project = await createPlaygroundProject(
      [
        { projectPath: entry, rawCode: encodeURIComponent(source) },
        {
          projectPath: 'demo/src/button/example/nested/Child.vue',
          rawCode: encodeURIComponent('<template>100% 完成</template>'),
        },
      ],
      { name, version: '1.2.3', iconsVersion: '1.2.1', vueVersion: '3.5.46', demoDependencies: {} },
      true,
    )
    expect(project.entry).toBe(entry)
    expect(project.files[entry]).toBe(source)
    expect(project.files['demo/src/button/example/nested/Child.vue']).toContain('100% 完成')
    expect(project.files['main.js']).toContain(name + '/style')
    expect(project.files['index.html']).toContain('lang="en-US"')
    expect(JSON.parse(project.files['package.json']).dependencies[name]).toBe('1.2.3')
  })
})

it('preserves a single SFC including Unicode, and routes project-only features to Vite', () => {
  const library = {
    name: '@cedar-design/ui-vue',
    version: '1.7.1',
    iconsVersion: '1.7.1',
    vueVersion: '3.5.46',
    demoDependencies: {},
  }
  const source = '<script setup>import { ref } from "vue"</script><template>编辑 ✓</template>'
  const url = vuePlaygroundUrl(source, library, false)!
  const files = JSON.parse(Buffer.from(new URL(url).hash.slice(1), 'base64').toString('utf8'))
  expect(files['App.vue']).toBe(source)
  expect(files._version).toBe('3.5.46')
  expect(vuePlaygroundUrl(source + '<style lang="less"></style>', library, false)).toBeUndefined()
  expect(vuePlaygroundUrl('<script setup>import Child from "./Child.vue"</script>', library, false)).toBeUndefined()
})

describe('compileVueSfc TypeScript support', () => {
  const loadLocalCompiler = async () => vueSfcCompiler as unknown as VueSfcCompilerLike

  it('compiles <script setup lang="ts"> with const assertions, generics, and type annotations', async () => {
    const source = `<script setup lang="ts">
import { ref } from 'vue'

type ButtonStatus = 'default' | 'primary' | 'success'
const statuses = ['default', 'primary', 'success'] as const
const count = ref<number>(0)
const label: string = 'Click'
function increment(step: number = 1): void {
  count.value += step
}
</script>

<template>
  <div>
    <c-button v-for="s in statuses" :key="s" :status="(s as ButtonStatus)" @click="increment(1)">
      {{ label }} {{ count }}
    </c-button>
  </div>
</template>

<style scoped>
.demo { gap: 8px; }
</style>`

    const esmResult = await compileVueSfc({
      source,
      filename: 'basic.vue',
      vueVersion: '3.5.46',
      fallbackVueVersion: '3.5.46',
      tsVersion: 'auto',
      moduleFormat: 'esm',
      loadLocalCompiler,
    })
    expect(esmResult.code).toContain('export default __sfc__')
    expect(esmResult.code).not.toContain('as const')
    expect(esmResult.code).not.toContain(': ButtonStatus')
    expect(esmResult.css).toContain('[data-v-')

    const cjsResult = await compileVueSfc({
      source,
      filename: 'basic.vue',
      vueVersion: 'local',
      fallbackVueVersion: '3.5.46',
      tsVersion: 'auto',
      moduleFormat: 'cjs',
      loadLocalCompiler,
    })
    const modExports: { default?: unknown } = {}
    const fn = new Function('require', 'exports', cjsResult.code)
    fn(() => ({ defineComponent: (x: unknown) => x, ref: (v: unknown) => ({ value: v }) }), modExports)
    expect(modExports.default).toBeTruthy()
  })

  it('compiles non-setup <script lang="ts"> with defineComponent and typed template expressions', async () => {
    const source = `<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  setup() {
    const items = ['a', 'b'] as const
    return { items }
  },
})
</script>
<template><span>{{ (items[0] as string) }}</span></template>`

    const res = await compileVueSfc({
      source,
      vueVersion: '3.5.46',
      fallbackVueVersion: '3.5.46',
      tsVersion: 'auto',
      moduleFormat: 'esm',
      loadLocalCompiler,
    })
    expect(res.code).toContain('__sfc__.render = __render__')
    expect(res.code).not.toContain('as const')
  })
})

describe('PlaygroundSelect custom dropdown', () => {
  it('opens menu, navigates with keyboard, selects option, and closes on outside click', async () => {
    const wrapper = mount(PlaygroundSelect, {
      props: {
        modelValue: '1.8.0',
        label: 'UI',
        ariaLabel: '组件库版本',
        options: [
          { value: '1.8.0', label: 'v1.8.0' },
          { value: '1.7.5', label: 'v1.7.5' },
          { value: '1.7.4', label: 'v1.7.4' },
        ],
      },
    })

    expect(wrapper.find('.ds-pg-dropdown-label').text()).toBe('UI')
    expect(wrapper.find('.ds-pg-dropdown-value').text()).toBe('v1.8.0')
    expect(wrapper.find('.ds-pg-dropdown-menu').exists()).toBe(false)

    await wrapper.find('.ds-pg-dropdown-trigger').trigger('click')
    expect(wrapper.find('.ds-pg-dropdown-menu').exists()).toBe(true)
    const options = wrapper.findAll('.ds-pg-dropdown-option')
    expect(options).toHaveLength(3)
    expect(options[0].classes()).toContain('ds-pg-dropdown-option--selected')

    await wrapper.find('.ds-pg-dropdown').trigger('keydown', { key: 'ArrowDown' })
    await wrapper.find('.ds-pg-dropdown').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1.7.5'])
    expect(wrapper.find('.ds-pg-dropdown-menu').exists()).toBe(false)

    await wrapper.find('.ds-pg-dropdown-trigger').trigger('click')
    expect(wrapper.find('.ds-pg-dropdown-menu').exists()).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ds-pg-dropdown-menu').exists()).toBe(false)
  })
})
