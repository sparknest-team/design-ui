export function collectPublicAssets(sourceCode: string, assetBase?: string): Record<string, string> {
  const publicAssets: Record<string, string> = {}
  if (!assetBase) return publicAssets
  for (const match of sourceCode.matchAll(/["'](\/(?!\/)[^"'<>\s]*\.(?:png|jpe?g|gif|webp|svg|avif|mp4|woff2?))["']/gi)) {
    publicAssets[match[1]] = new URL(match[1].slice(1), assetBase).href
  }
  return publicAssets
}

export function pickDemoDependencies(
  sourceCode: string,
  demoDependencies: Record<string, string> = {},
): Record<string, string> {
  const resolved: Record<string, string> = {}
  for (const [name, version] of Object.entries(demoDependencies)) {
    if (sourceCode.includes("'" + name) || sourceCode.includes('"' + name)) {
      resolved[name] = version
    }
  }
  return resolved
}

export function submitStackBlitzProject(
  tab: Window,
  { files, entry, title, description }: { files: Record<string, string>; entry: string; title: string; description: string },
) {
  const doc = tab.document
  const form = doc.createElement('form')
  form.method = 'post'
  form.action = 'https://stackblitz.com/run?startScript=dev&file=' + encodeURIComponent(entry)
  const fields: Record<string, string> = {
    'project[title]': title,
    'project[description]': description,
    'project[template]': 'node',
  }
  for (const [name, code] of Object.entries(files)) fields['project[files][' + name + ']'] = code
  for (const [name, value] of Object.entries(fields)) {
    const input = doc.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.append(input)
  }
  doc.body.append(form)
  form.submit()
}

export async function openPlaygroundWithTab(
  english: boolean,
  openExternalOrProject: (tab: Window, assetBase: string) => Promise<{
    redirectUrl?: string
    files?: Record<string, string>
    entry?: string
    title?: string
    description?: string
  }>,
) {
  // Open synchronously while the click still carries user activation.
  const tab = window.open('about:blank', '_blank')
  if (!tab) throw new Error('Popup blocked')
  tab.opener = null
  try {
    tab.document.body.textContent = english ? 'Loading demo…' : '正在加载示例…'
    const base = typeof import.meta !== 'undefined' && (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL
    const assetBase = new URL(base || '/', window.location.origin).href
    const result = await openExternalOrProject(tab, assetBase)
    if (result.redirectUrl) {
      tab.location.replace(result.redirectUrl)
      return
    }
    if (result.files && result.entry) {
      submitStackBlitzProject(tab, {
        files: result.files,
        entry: result.entry,
        title: result.title ?? 'Component Demo',
        description: result.description ?? 'Component library demo',
      })
    }
  } catch (error) {
    tab.close()
    throw error
  }
}
