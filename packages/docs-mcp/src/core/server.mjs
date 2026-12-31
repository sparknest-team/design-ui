import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { fromSeed } from '../../../design-tokens/src/from-seed.mjs'

export async function startDocsMcpServer({ sites, version, frameworkLabel = 'Vue', createCatalog }) {
  const catalog = await createCatalog(sites)
  const server = new McpServer({ name: catalog.packageName, version })
  const scope = {
    version: z.string().min(1).describe('Exact package version from list_versions'),
    locale: z.enum(['zh-CN', 'en-US']).default('zh-CN'),
  }
  const component = z.string().min(1).describe('Component id from search_components')
  const text = (value) => ({ type: 'text', text: value })
  const result = (value, { version: v, locale }) => ({
    content: [text(value), text(`${catalog.packageName}@${v} (${locale})`)],
  })

  server.registerTool(
    'list_versions',
    {
      description: `List the ${frameworkLabel} package versions and languages in the configured documentation builds.`,
      inputSchema: {},
    },
    () => ({
      content: [text(JSON.stringify({ package: catalog.packageName, releases: catalog.listVersions() }))],
    }),
  )

  server.registerTool(
    'search_components',
    {
      description:
        'Find component ids by name, title or literal documentation keyword. Omit query to list all components.',
      inputSchema: { ...scope, query: z.string().default('') },
    },
    async (input) => {
      const rows = await catalog.searchComponents(input.version, input.locale, input.query)
      return result(rows.map(({ id, title }) => id + ' — ' + title).join('\n') || 'No matching component.', input)
    },
  )

  server.registerTool(
    'get_component',
    {
      description: `Read a component’s ${frameworkLabel} API reference and example links from the selected version.`,
      inputSchema: { ...scope, component },
    },
    async (input) => {
      const page = await catalog.getComponent(input.version, input.locale, input.component)
      return result(page.markdown, input)
    },
  )

  server.registerTool(
    'get_demo',
    {
      description: `Read the same standalone ${frameworkLabel} demo source, including imports, that the documentation page copies. Use an example path from get_component.`,
      inputSchema: { ...scope, component, source: z.string().min(1) },
    },
    async (input) => result(await catalog.getDemo(input.version, input.locale, input.component, input.source), input),
  )

  server.registerTool(
    'search_practices',
    {
      description: 'Find business scenarios for a version by title or workflow keyword.',
      inputSchema: { ...scope, query: z.string().default('') },
    },
    async (input) => {
      const rows = await catalog.searchPractices(input.version, input.locale, input.query)
      return result(
        rows.map(({ id, title }) => id + ' — ' + title).join('\n') || 'No matching business scenario.',
        input,
      )
    },
  )

  server.registerTool(
    'get_practice',
    {
      description: `Read the business scenario and its standalone ${frameworkLabel} example files for the selected version and locale.`,
      inputSchema: { ...scope, practice: z.string().min(1).describe('Scenario id from search_practices') },
    },
    async (input) => {
      const page = await catalog.getPractice(input.version, input.locale, input.practice)
      const response = result(page.markdown, input)
      for (const { source, content } of page.files) response.content.push(text(source), text(content))
      return response
    },
  )

  server.registerTool(
    'generate_theme_from_seed',
    {
      description:
        'Generate a contrast-safe W3C DTCG / OKLCH StyleVars theme object from high-level brand & visual seeds (primary, accent, surface, content, info, success, warning, danger, mode, radius, borderWidth, shadow, backdropBlur, density, fontFamily, recipe).',
      inputSchema: {
        primary: z.string().optional().describe('Primary action CSS color (#hex, rgb(), hsl(), or oklch())'),
        accent: z.string().optional().describe('Selection/focus accent CSS color'),
        surface: z.string().optional().describe('Page background CSS color'),
        content: z.string().optional().describe('Primary ink CSS color'),
        info: z.string().optional().describe('Informational status CSS color'),
        success: z.string().optional().describe('Success status CSS color'),
        warning: z.string().optional().describe('Warning status CSS color'),
        danger: z.string().optional().describe('Danger/error status CSS color'),
        mode: z.enum(['light', 'dark']).optional(),
        radius: z
          .union([
            z.enum(['none', 'sharp', 'sm', 'md', 'lg', 'xl', 'pill']),
            z.object({
              sm: z.string().optional(),
              md: z.string().optional(),
              lg: z.string().optional(),
              pill: z.string().optional(),
            }),
          ])
          .optional(),
        borderWidth: z.string().optional(),
        shadow: z
          .union([
            z.enum(['none', 'flat', 'crisp', 'soft', 'brutal']),
            z.object({ sm: z.string().optional(), md: z.string().optional(), lg: z.string().optional() }),
          ])
          .optional(),
        backdropBlur: z.string().optional().describe("Blur preset ('none' | 'sm' | 'md' | 'lg') or CSS length/blur()"),
        density: z
          .union([
            z.enum(['compact', 'default', 'comfortable']),
            z.object({
              xs: z.string().optional(),
              sm: z.string().optional(),
              md: z.string().optional(),
              lg: z.string().optional(),
              xl: z.string().optional(),
            }),
          ])
          .optional(),
        fontFamily: z.string().optional(),
        recipe: z
          .object({
            tonalMix: z.string().optional(),
            standardBgMix: z.string().optional(),
            standardBorderMix: z.string().optional(),
            hoverOpacity: z.union([z.number(), z.string()]).optional(),
            activeOpacity: z.union([z.number(), z.string()]).optional(),
            plainHoverOpacity: z.union([z.number(), z.string()]).optional(),
            plainActiveOpacity: z.union([z.number(), z.string()]).optional(),
          })
          .optional(),
        prefix: z.enum(['c', 'mp']).optional().describe('Token prefix: c for Cedar desktop, mp for Maple mobile'),
      },
    },
    (input) => {
      const inferredPrefix = input.prefix ?? (catalog.packageName.includes('maple') ? 'mp' : 'c')
      const { prefix: _p, ...seed } = input
      const styleVars = fromSeed(seed, { prefix: inferredPrefix })
      return { content: [text(JSON.stringify(styleVars, null, 2))] }
    },
  )

  await server.connect(new StdioServerTransport())
}
