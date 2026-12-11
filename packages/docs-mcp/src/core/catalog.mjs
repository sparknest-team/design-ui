import { readdir, readFile, realpath } from 'node:fs/promises'
import { isAbsolute, join, relative, sep } from 'node:path'

const languages = ['zh-CN', 'en-US']
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/
const componentLinks = /\[([^\]\n]+)\]\(components\/([a-z0-9-]+)\.md\)/g
const practiceLinks = /\[([^\]\n]+)\]\(practices\/([a-z0-9-]+)\.md\)/g
const indexedPages = (markdown, links) =>
  new Map(Array.from(markdown.matchAll(links), ([, title, id]) => [id, { id, title }]))

async function hasIndex(directory) {
  try {
    return await readFile(join(directory, 'index.md'), 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return undefined
    throw error
  }
}

export async function createReferenceCatalog(
  sites,
  { frameworkLabel = 'Vue', packageSuffix = '-vue', exampleExtensions = ['.vue', '.tsx', '.jsx'] } = {},
) {
  if (!sites?.length) throw new Error(`Supply one or more ${frameworkLabel} documentation build directories.`)
  const extGroup = exampleExtensions.map((ext) => ext.replace(/^\./, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  const demoLinks = new RegExp(`\\]\\((\\.\\.\\/examples\\/[a-z0-9._/-]+\\.(?:${extGroup}))\\)`, 'gi')
  const packageHeading = new RegExp(`^# (@[\\w-]+\\/[\\w-]+${packageSuffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\r?$`, 'm')
  const releases = new Map()
  let packageName

  for (const site of sites) {
    const root = await realpath(join(site, 'reference'))
    for (const entry of await readdir(root, { withFileTypes: true })) {
      if (!entry.isDirectory() || !versionPattern.test(entry.name)) continue
      const version = entry.name
      const folder = join(root, version)
      if (releases.get(version)?.folder === folder) continue
      if (releases.has(version)) throw new Error(`Duplicate documentation snapshot for ${version}.`)
      const indexes = new Map()
      for (const locale of languages) {
        const markdown = await hasIndex(join(folder, locale))
        if (!markdown) continue
        const name = packageHeading.exec(markdown)?.[1]
        if (!name || (packageName && name !== packageName)) {
          throw new Error(`Use documentation builds for a single ${frameworkLabel} package per server.`)
        }
        packageName = name
        const components = indexedPages(markdown, componentLinks)
        if (components.size === 0) throw new Error(`Component index is empty for ${version} (${locale}).`)
        indexes.set(locale, { components, practices: indexedPages(markdown, practiceLinks) })
      }
      if (indexes.size) releases.set(version, { folder, indexes })
    }
  }
  if (!packageName) throw new Error(`No built ${frameworkLabel} documentation snapshots found.`)

  function releaseFor(version, locale) {
    const release = releases.get(version)
    if (!release) throw new Error(`Unknown version ${version}. Use list_versions.`)
    const pages = release.indexes.get(locale)
    if (!pages) throw new Error(`No ${locale} component index for ${version}.`)
    return { folder: join(release.folder, locale), pages }
  }

  async function getPage(version, locale, section, id) {
    const { folder, pages } = releaseFor(version, locale)
    const entry = pages[section].get(id.toLowerCase())
    if (!entry) {
      throw new Error(`Unknown ${section === 'components' ? 'component' : 'practice'} ${id} for ${version} (${locale}).`)
    }
    const markdown = await readFile(join(folder, section, entry.id + '.md'), 'utf8')
    const demos = Array.from(new Set(Array.from(markdown.matchAll(demoLinks), ([, source]) => source)))
    return { ...entry, markdown, demos }
  }

  async function searchPages(version, locale, section, query) {
    const { pages } = releaseFor(version, locale)
    const term = query.trim().toLowerCase()
    const matches = await Promise.all(
      Array.from(pages[section].values(), async (entry) => {
        const name = (entry.id + ' ' + entry.title).toLowerCase()
        if (!term || name.includes(term)) return { ...entry, rank: entry.id === term ? 0 : 1 }
        const { markdown } = await getPage(version, locale, section, entry.id)
        if (markdown.toLowerCase().includes(term)) return { ...entry, rank: 2 }
      }),
    )
    return matches
      .filter(Boolean)
      .sort((left, right) => left.rank - right.rank || left.id.localeCompare(right.id))
      .map(({ id, title }) => ({ id, title }))
  }

  async function readExample(folder, locale, section, source) {
    const assets = await realpath(join(folder, 'examples'))
    const target = await realpath(join(folder, section, source))
    const path = relative(assets, target)
    const hasAllowedExt = exampleExtensions.some((ext) => path.endsWith(ext))
    const matchesLocale =
      path.endsWith(`.${locale}.vue`) ||
      path.endsWith(`.${locale}.tsx`) ||
      path.endsWith(`.${locale}.jsx`) ||
      (!/\.(?:zh-CN|en-US)\.[^.]+$/.test(path) && hasAllowedExt)
    if (isAbsolute(path) || path === '..' || path.startsWith('..' + sep) || !matchesLocale) {
      throw new Error('The example must be inside the chosen language snapshot.')
    }
    return readFile(target, 'utf8')
  }

  const getComponent = (version, locale, id) => getPage(version, locale, 'components', id)
  const searchComponents = (version, locale, query) => searchPages(version, locale, 'components', query)
  const searchPractices = (version, locale, query) => searchPages(version, locale, 'practices', query)

  async function getDemo(version, locale, id, source) {
    const page = await getComponent(version, locale, id)
    if (!page.demos.includes(source)) throw new Error('Use a demo path listed by get_component for this component.')
    const { folder } = releaseFor(version, locale)
    return readExample(folder, locale, 'components', source)
  }

  async function getPractice(version, locale, id) {
    const { folder } = releaseFor(version, locale)
    const page = await getPage(version, locale, 'practices', id)
    const files = await Promise.all(
      page.demos.map(async (source) => ({
        source,
        content: await readExample(folder, locale, 'practices', source),
      })),
    )
    return { ...page, files }
  }

  function listVersions() {
    return Array.from(releases, ([version, release]) => ({
      version,
      locales: Array.from(release.indexes.keys()),
    })).sort((left, right) => right.version.localeCompare(left.version, 'en', { numeric: true }))
  }

  return { packageName, listVersions, getComponent, searchComponents, getDemo, searchPractices, getPractice }
}
