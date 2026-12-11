import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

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

  await server.connect(new StdioServerTransport())
}
