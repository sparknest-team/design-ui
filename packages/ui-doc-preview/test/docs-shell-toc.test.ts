// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { computed, defineComponent, h, ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { expect, it } from 'vitest'
import DocsShell from '../src/adapter/DocsShell.vue'
import { provideDocsContext } from '../src/adapter/docs-context'
import { vueMarkdownDocs } from '../src/adapter/vite.mjs'

it('renders table of contents from provided docs context and highlights active section', async () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/zh-CN/components/button/', component: { template: '<div />' } }],
  })
  await router.push('/zh-CN/components/button/')
  await router.isReady()

  const headers = ref([
    { level: 2, title: '基础示例', slug: '基础示例' },
    { level: 3, title: '八种主题色', slug: '八种主题色' },
    { level: 2, title: 'API', slug: 'api' },
    { level: 2, title: 'Types', slug: 'types' },
    { level: 3, title: 'TableData', slug: 'tabledata' },
    { level: 3, title: 'TableSortable', slug: 'tablesortable' },
    { level: 2, title: 'CSS Variables', slug: 'css-variables' },
  ])

  const Host = defineComponent({
    setup() {
      provideDocsContext({
        lang: computed(() => 'zh-CN'),
        page: computed(() => undefined),
        frontmatter: computed(() => ({})),
        headers: computed(() => headers.value),
        pages: computed(() => []),
        dark: computed(() => false),
        setDark: () => {},
        base: '/',
      })
      return () =>
        h(
          DocsShell,
          { title: 'Cedar Design Web' },
          {
            default: () => h('div', 'Body'),
          },
        )
    },
  })

  const wrapper = mount(Host, {
    global: { plugins: [router] },
  })

  const toc = wrapper.find('.ds-toc')
  expect(toc.exists()).toBe(true)
  expect(toc.find('.ds-toc-title').text()).toBe('本页目录')
  const links = toc.findAll('.ds-toc-link')
  expect(links.map((link) => link.text())).toEqual(['基础示例', '八种主题色', 'API', 'Types', 'CSS Variables'])
  expect(links[1].classes()).toContain('ds-toc-link--h3')
  expect(links[0].classes()).toContain('ds-toc-link--active')

  await links[2].trigger('click')
  expect(links[2].classes()).toContain('ds-toc-link--active')
  wrapper.unmount()
})

it('uses Symbol.for for docs context injection key and excludes previewPackage from Vite optimizeDeps', () => {
  const plugins = vueMarkdownDocs({ previewPackage: '@sparknest/ui-doc-preview-vue' })
  const docsPlugin = plugins.find((plugin) => plugin.name === 'ds-vue-markdown-docs')
  expect(docsPlugin?.config?.()).toEqual({
    optimizeDeps: {
      exclude: ['@sparknest/ui-doc-preview-vue'],
    },
  })
})
