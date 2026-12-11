import { describe, expect, it } from 'vitest'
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
