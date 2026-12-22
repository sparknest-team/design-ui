import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import DemoPreview from '../src/adapter/DemoPreview.vue'
import DemoSource from '../src/adapter/DemoSource.vue'
import DocsNavbarTools from '../src/adapter/DocsNavbarTools.vue'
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

    const actions = wrapper.find('.vmi-previewer-actions')
    expect(actions.classes()).not.toContain('vmi-previewer-actions--sticky')

    const toggle = wrapper.find('button[aria-expanded]')
    expect(toggle.exists()).toBe(true)
    await toggle.trigger('click')
    expect(actions.classes()).toContain('vmi-previewer-actions--sticky')
    expect(wrapper.find('.vmi-previewer-sources').exists()).toBe(true)
    const tabs = wrapper.findAll('.vmi-previewer-tabs-tab')
    expect(tabs.map((t) => t.text())).toEqual(['basic.vue', 'helper.ts'])
    await tabs[1].trigger('click')
    expect(wrapper.find('.vmi-previewer-sources-item').text()).toContain('export const a = 1')

    await toggle.trigger('click')
    expect(actions.classes()).not.toContain('vmi-previewer-actions--sticky')
  })

  it('restores scroll position when collapsing a sticky source panel scrolled past its top', async () => {
    const scrollBySpy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    try {
      const wrapper = mount(DemoSource, {
        props: {
          defaultShowCode: true,
          sources: [
            {
              name: 'long.vue',
              rawCode: 'const lines = 200',
              highlightCode: '<pre><code>const lines = 200</code></pre>',
            },
          ],
        },
      })
      const actionsEl = wrapper.find('.vmi-previewer-actions').element as HTMLElement
      const rootEl = actionsEl.parentElement as HTMLElement

      let collapsed = false
      vi.spyOn(rootEl, 'getBoundingClientRect').mockReturnValue({
        top: -540,
        bottom: 660,
        left: 0,
        right: 800,
        width: 800,
        height: 1200,
        x: 0,
        y: -540,
        toJSON: () => ({}),
      })
      vi.spyOn(actionsEl, 'getBoundingClientRect').mockImplementation(() => ({
        top: collapsed ? -540 : 60,
        bottom: collapsed ? -498 : 102,
        left: 0,
        right: 800,
        width: 800,
        height: 42,
        x: 0,
        y: collapsed ? -540 : 60,
        toJSON: () => ({}),
      }))

      collapsed = false
      const clickPromise = wrapper.find('button[aria-expanded]').trigger('click')
      collapsed = true
      await clickPromise
      expect(scrollBySpy).toHaveBeenCalledWith({ top: -600, behavior: 'instant' })
      wrapper.unmount()
    } finally {
      scrollBySpy.mockRestore()
    }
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
        searchDocs: [
          { path: '/zh-CN/components/button/', title: 'Button 按钮', lang: 'zh-CN', excerpt: 'Button usage' },
        ],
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

  it('opens mobile navigation drawer with primary navbar links, direction toggle, GitHub link, and backdrop close even when sidebar is hidden', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/zh-CN/', component: { template: '<div>Landing</div>' } },
        { path: '/zh-CN/components/button/', component: { template: '<div>Button</div>' } },
        { path: '/zh-CN/guide/ai/', component: { template: '<div>AI</div>' } },
      ],
    })
    await router.push('/zh-CN/')
    await router.isReady()

    const Host = defineComponent({
      components: { DocsShell, DocsNavbarTools },
      template: `
        <DocsShell
          title="Maple Design Mobile"
          home-path="/zh-CN/"
          :hide-sidebar="true"
          :navbar="[
            { text: '开始使用', link: '/zh-CN/' },
            { text: '组件', link: '/zh-CN/components/button/' },
            { text: 'AI 与工具', link: '/zh-CN/guide/ai/' },
          ]"
        >
          <template #navbar-end>
            <DocsNavbarTools
              language="zh-CN"
              repository="https://github.com/sparknest-team/maple-design-mobile"
              theme="lightTheme"
              :themes="[{ value: 'lightTheme', label: '默认亮色' }]"
            />
          </template>
          <router-view />
        </DocsShell>
      `,
    })

    const wrapper = mount(Host, {
      global: { plugins: [router] },
    })

    const toggle = wrapper.find('.ds-menu-toggle')
    expect(toggle.exists()).toBe(true)
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('.ds-sidebar-backdrop').exists()).toBe(false)
    expect(wrapper.find('.ds-drawer-nav').exists()).toBe(false)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.ds-sidebar').classes()).toContain('ds-sidebar--open')
    expect(wrapper.find('.ds-sidebar-backdrop').exists()).toBe(true)

    const drawerLinks = wrapper.findAll('.ds-drawer-nav__link')
    expect(drawerLinks.map((link) => link.text())).toEqual(['开始使用', '组件', 'AI 与工具'])
    expect(wrapper.find('.ds-drawer-tools .docs-direction-toggle').exists()).toBe(true)
    expect(wrapper.find('.ds-drawer-tools__github').attributes('href')).toBe(
      'https://github.com/sparknest-team/maple-design-mobile',
    )

    await wrapper.find('.ds-sidebar-backdrop').trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('.ds-sidebar-backdrop').exists()).toBe(false)
    wrapper.unmount()
  })
})
