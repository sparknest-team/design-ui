#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  compileComponentTokenLess,
  compileReferenceColorLess,
  compileSystemLess,
  getSortedSystemTokenNames,
  loadDtcgTokens,
  writeIfChanged,
} from '../src/compiler.mjs'
import { captureBaselineSnapshot } from '../src/snapshot.mjs'
import { validateComponentArchetypes, validateDtcgTree } from '../src/validator.mjs'

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const designUiRoot = resolve(pkgRoot, '../..')
const workspaceRoot = resolve(designUiRoot, '..')
const command = process.argv[2] ?? 'check'

function loadValidated() {
  const tree = loadDtcgTokens(resolve(pkgRoot, 'tokens'))
  const result = validateDtcgTree(tree)
  if (!result.valid) {
    console.error('DTCG validation failed:')
    for (const err of result.errors) console.error(`  - ${err}`)
    process.exit(1)
  }
  return { tree, ...result }
}

if (command === 'snapshot') {
  const outputPath = resolve(pkgRoot, 'snapshots/v0-baseline.json')
  const snap = captureBaselineSnapshot({ workspaceRoot, outputPath })
  console.log(
    `Captured v0 baseline snapshot -> ${outputPath} (Cedar: ${snap.cedar.totalLight} light / ${snap.cedar.totalDarkOverrides} dark; Maple: ${snap.maple.totalLight} light / ${snap.maple.totalDarkOverrides} dark)`,
  )
} else if (command === 'check') {
  const { tree, tokenCount } = loadValidated()
  const compMap = {}
  for (const [comp, node] of Object.entries(tree.comp ?? {})) {
    if (comp.startsWith('$')) continue
    compMap[comp] = Object.keys(node).filter((k) => !k.startsWith('$'))
  }
  const archRes = validateComponentArchetypes(compMap, {
    sharedFieldTokens: compMap['field-decorator'] ?? [],
    sharedButtonTokens: compMap.button ?? [],
  })
  if (!archRes.valid) {
    console.error('Anatomical archetype validation failed:')
    for (const v of archRes.violations) {
      console.error(`  - ${v.component} (${v.archetype}): missing mandatory slot "${v.missingSlot}"`)
    }
    process.exit(1)
  }
  console.log(
    `DTCG check passed: ${tokenCount} structured tokens & ${Object.keys(compMap).length} component archetypes validated with 0 bare RGB tuples.`,
  )
} else if (command === 'build') {
  const { tree, flat, tokenCount } = loadValidated()
  const targets = [
    {
      platform: 'cedar',
      prefix: 'c',
      darkAttr: 'cedar-theme',
      srcRoot: resolve(workspaceRoot, 'cedar-design-web/packages/ui/src'),
    },
    {
      platform: 'maple',
      prefix: 'mp',
      darkAttr: 'maple-theme',
      srcRoot: resolve(workspaceRoot, 'maple-design-mobile/packages/ui/src'),
    },
  ]

  let written = 0
  for (const t of targets) {
    if (!existsSync(t.srcRoot)) continue
    const refColor = compileReferenceColorLess({ flat, prefix: t.prefix, darkAttr: t.darkAttr })
    if (writeIfChanged(resolve(t.srcRoot, 'style/color/colors.less'), refColor.colorsLess)) written++
    if (writeIfChanged(resolve(t.srcRoot, 'style/color/css-variables.less'), refColor.cssVariablesLess)) written++

    const sysLess = compileSystemLess({
      flat,
      platform: t.platform,
      prefix: t.prefix,
      darkAttr: t.darkAttr,
    })
    if (writeIfChanged(resolve(t.srcRoot, 'style/theme/system.less'), sysLess)) written++

    // Compile any DTCG-managed component token.less files under tree.comp
    for (const [compDir, compNode] of Object.entries(tree.comp ?? {})) {
      if (compDir.startsWith('$')) continue
      const meta = compNode.$extensions?.sparknest ?? {}
      if (meta.platforms && !meta.platforms.includes(t.platform)) continue
      const pickPlatformStr = (field, fallback = '') =>
        typeof field === 'string' ? field : (field?.[t.platform] ?? fallback)
      const targetRel = pickPlatformStr(meta.tokenFile, `${compDir}/style/token.less`)
      const localScopeImport = pickPlatformStr(meta.localScopeImport, '../../style/theme/local-scope.less')
      const extraHeader = pickPlatformStr(meta.extraHeader, '')
      const extraFooter = pickPlatformStr(meta.extraFooter, '')
      const namespaceMap = meta.namespace !== undefined ? { [compDir]: meta.namespace } : {}

      const compLess = compileComponentTokenLess({
        flat,
        componentDir: compDir,
        platform: t.platform,
        prefix: t.prefix,
        darkAttr: t.darkAttr,
        namespaceMap,
        localScopeImport,
        extraHeader,
        extraFooter,
      })
      if (compLess && writeIfChanged(resolve(t.srcRoot, targetRel), compLess)) {
        written++
      }
    }
  }

  // Update theme-contract.json system tokens list
  const contractPath = resolve(designUiRoot, 'packages/theme-contract/contracts/theme-contract.json')
  if (existsSync(contractPath)) {
    const contractDoc = JSON.parse(readFileSync(contractPath, 'utf8'))
    contractDoc.tokens.system = getSortedSystemTokenNames(flat)
    if (writeIfChanged(contractPath, JSON.stringify(contractDoc, null, 2) + '\n')) written++
  }

  console.log(`DTCG build succeeded: ${tokenCount} tokens compiled, ${written} target file(s) updated.`)
} else {
  console.error(`Unknown command "${command}". Supported: snapshot | check | build`)
  process.exit(2)
}
