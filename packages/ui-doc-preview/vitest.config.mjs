import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: {} },
  test: {
    include: [
      'test/direction.test.ts',
      'test/demo-preview.test.ts',
      'test/docs-shell-toc.test.ts',
      'test/highlight.test.ts',
      'test/playground.test.ts',
      'test/sandbox.test.ts',
      'test/scroll-hash.test.ts',
      'test/source-item.test.ts',
    ],
    environment: 'jsdom',
  },
})
