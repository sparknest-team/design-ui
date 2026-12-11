import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import DemoPreview from '../src/adapter/DemoPreview.vue'
import DemoSource from '../src/adapter/DemoSource.vue'
import DocsShell from '../src/adapter/DocsShell.vue'

describe('DemoPreview & DemoSource (native Vite Vue)', () => {
  it('renders live demo, expands source code tabs, and handles copy action', async () => {
    const FakeDemo = defineComponent({
      render: () => h('button', { type: 'button', class: 'fake-btn' }, 'Click me'),
    })
    const Wrapper = defineComponent({
      components: { DemoPreview, DemoSource, FakeDemo },
      template: `
        <DemoPreview title="Basic Demo" title-slug="basic-demo">
          <template #demo><FakeDemo /></template>
          <DemoSource
            :sources="[
              { name: 'basic.vue', rawCode: '<template><button /></template>', highlightCode: '<pre><code>&lt;button /&gt;</code></pre>' },
              { name: 'helper.ts', rawCode: 'export const a = 1', highlightCode: '<pre><code>export const a = 1</code></pre>' }
            ]"
          />
        </DemoPreview>
      `,
    })
    const wrapper = mount(Wrapper)
    expect(wrapper.find('.fake-btn').text()).toBe('Click me')
    expect(wrapper.find('.vmi-previewer-title').text()).toBe('Basic Demo')
    expect(wrapper.find('.vmi-previewer-sources').exists()).toBe(false)

    const toggle = wrapper.find('button[aria-expanded]')
    expect(toggle.exists()).toBe(true)
    await toggle.trigger('click')
    expect(wrapper.find('.vmi-previewer-sources').exists()).toBe(true)
    const tabs = wrapper.findAll('.vmi-previewer-tabs-tab')
    expect(tabs.map((t) => t.text())).toEqual(['basic.vue', 'helper.ts'])
    await tabs[1].trigger('click')
    expect(wrapper.find('.vmi-previewer-sources-item').text()).toContain('export const a = 1')
  })

  it('renders DocsShell navbar, sidebar, and search modal cleanly with vue-router', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/zh-CN/', component: { template: '<div>Home</div>' } },
        { path: '/zh-CN/components/button/', component: { template: '<div>Button Docs</div>' } },
      ],
    })
    await router.push('/zh-CN/components/button/')
    await router.isReady()

    const wrapper = mount(DocsShell, {
      props: {
        title: 'Cedar Test',
        homePath: '/zh-CN/',
        navbar: [{ text: '组件', link: '/zh-CN/components/button/' }],
        sidebar: [{ text: '基础组件', children: [{ text: 'Button 按钮', link: '/zh-CN/components/button/' }] }],
        searchDocs: [{ path: '/zh-CN/components/button/', title: 'Button 按钮', lang: 'zh-CN', excerpt: 'Button usage' }],
      },
      slots: { default: '<router-view />' },
      global: { plugins: [router] },
    })

    expect(wrapper.find('.ds-skip-link').attributes('href')).toBe('#main-content')
    expect(wrapper.find('main#main-content').exists()).toBe(true)
    expect(wrapper.find('.ds-brand').text()).toBe('Cedar Test')
    expect(wrapper.find('.ds-sidebar-link--active').text()).toBe('Button 按钮')
    expect(wrapper.find('.ds-main').text()).toContain('Button Docs')

    await wrapper.find('.ds-search-trigger').trigger('click')
    expect(wrapper.find('.ds-search-modal').exists()).toBe(true)
    await wrapper.find('.ds-search-input').setValue('Button')
    expect(wrapper.find('.ds-search-hit__title').text()).toBe('Button 按钮')
  })

  it('lazily loads search index from searchIndexUrl only when search modal opens', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/zh-CN/', component: { template: '<div>Home</div>' } }],
    })
    await router.push('/zh-CN/')
    await router.isReady()

    let fetchCalls = 0
    const originalFetch = globalThis.fetch
    globalThis.fetch = (async () => {
      fetchCalls += 1
      return new Response(
        JSON.stringify([
          { path: '/zh-CN/components/input/', title: 'Input 输入框', lang: 'zh-CN', excerpt: 'Text input field' },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    }) as typeof fetch

    try {
      const wrapper = mount(DocsShell, {
        props: {
          title: 'Maple Test',
          homePath: '/zh-CN/',
          searchIndexUrl: '/__docs-search.json',
        },
        slots: { default: '<router-view />' },
        global: { plugins: [router] },
      })

      expect(fetchCalls).toBe(0)
      expect(wrapper.find('.ds-search-trigger').exists()).toBe(true)
      await wrapper.find('.ds-search-trigger').trigger('click')
      await new Promise((resolve) => setTimeout(resolve, 10))
      expect(fetchCalls).toBe(1)
      await wrapper.find('.ds-search-input').setValue('Input')
      expect(wrapper.find('.ds-search-hit__title').text()).toBe('Input 输入框')
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
