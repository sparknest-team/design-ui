import { optimizeSvgAsset, pascalCase, svgFiles, syncGeneratedIconFiles, iconSpinStylesheet } from '../core/index.mjs'

function componentSource({ runtimeName, svg }) {
  return `<template>\n  ${svg}\n</template>\n\n<script setup lang="ts">\nimport { computed, type CSSProperties } from 'vue'\n\ndefineOptions({ name: '${runtimeName}' })\n\nconst props = withDefaults(defineProps<{\n  size?: string | number\n  color?: string\n  rotate?: number\n  spin?: boolean\n  title?: string\n  strokeWidth?: number\n  strokeLinecap?: 'butt' | 'round' | 'square'\n  strokeLinejoin?: 'bevel' | 'inherit' | 'miter' | 'round'\n}>(), {\n  strokeWidth: 4,\n  strokeLinecap: 'butt',\n  strokeLinejoin: 'miter',\n})\nconst emit = defineEmits<{ click: [event: MouseEvent] }>()\nconst numericSizeRE = /^-?(?:\\d+|\\d*\\.\\d+)$/\nconst style = computed<CSSProperties>(() => ({\n  width: '1em',\n  height: '1em',\n  flexShrink: 0,\n  color: props.color,\n  fontSize: typeof props.size === 'number' || numericSizeRE.test(props.size?.trim() ?? '') ? \`\${props.size}px\` : props.size,\n  transform: props.rotate ? \`rotate(\${props.rotate}deg)\` : undefined,\n}))\n</script>\n`
}

function componentIndex({ componentName, fileName }) {
  return `import type { App } from 'vue'\nimport type { IconComponent } from '../_utils/icon-component'\nimport _${componentName} from './${fileName}.vue'\n\nexport const ${componentName}: IconComponent = Object.assign(_${componentName}, {\n  install(app: App) { app.component(_${componentName}.name!, _${componentName}) },\n})\n`
}

export async function generateVueIcons({
  svgRoot,
  sourceRoot,
  exportPrefix = '',
  runtimePrefix = '',
  classPrefix = 'ui-icon',
  check = false,
}) {
  const expected = new Map()
  expected.set(
    '_utils/icon-component.ts',
    `import type { AllowedComponentProps, App, ComponentCustomProps, ComponentOptionsMixin, DefineComponent, SVGAttributes, VNodeProps } from 'vue'

export interface IconProps {
  size?: string | number
  color?: string
  title?: string
  strokeWidth?: number
  strokeLinecap?: 'butt' | 'round' | 'square'
  strokeLinejoin?: 'bevel' | 'inherit' | 'miter' | 'round'
  rotate?: number
  spin?: boolean
}

type IconEmits = { click: (event: MouseEvent) => any }
type IconDefaults = {
  strokeWidth: number
  strokeLinecap: NonNullable<IconProps['strokeLinecap']>
  strokeLinejoin: NonNullable<IconProps['strokeLinejoin']>
}

export type IconComponent = DefineComponent<
  IconProps, {}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, IconEmits, string,
  VNodeProps & AllowedComponentProps & ComponentCustomProps,
  Readonly<IconProps> & Pick<SVGAttributes, 'aria-hidden'> & Readonly<{ onClick?: (event: MouseEvent) => any }>,
  IconDefaults
> & { install(app: App): void }
`,
  )
  expected.set('../style.css', iconSpinStylesheet(classPrefix))
  const icons = []
  const names = new Map()

  for (const path of await svgFiles(svgRoot)) {
    let componentName = ''
    let runtimeName = ''
    let fileName = ''
    const { svg: optimized } = await optimizeSvgAsset(path, {
      plugins: ({ rawName, preserveColor, rootUsesNoFill }) => {
        fileName = `icon-${rawName}`
        componentName = `${exportPrefix}${pascalCase(rawName)}`
        runtimeName = `${runtimePrefix}${componentName}`
        if (names.has(componentName))
          throw new Error(`Duplicate icon ${componentName}: ${names.get(componentName)} and ${path}`)
        names.set(componentName, path)
        return [
          {
            name: 'addAttributesToSVGElement',
            params: {
              attributes: [
                { ':class': `['${classPrefix}', { '${classPrefix}--spin': props.spin }]` },
                { ':style': 'style' },
                ...(preserveColor ? [] : [{ fill: rootUsesNoFill ? 'none' : 'currentColor' }]),
                { ':aria-hidden': '!props.title' },
                { ':stroke-width': 'props.strokeWidth' },
                { ':stroke-linecap': 'props.strokeLinecap' },
                { ':stroke-linejoin': 'props.strokeLinejoin' },
                { role: 'img' },
                { '@click': `emit('click', $event)` },
              ],
            },
          },
        ]
      },
    })
    const svg = optimized.replace(/<svg([^>]*)>/, `<svg$1><title v-if="props.title">{{ props.title }}</title>`)
    icons.push({ fileName, componentName })
    expected.set(`${fileName}/${fileName}.vue`, componentSource({ runtimeName, svg }))
    expected.set(`${fileName}/index.ts`, componentIndex({ componentName, fileName }))
  }

  expected.set(
    'index.ts',
    `export type { IconComponent, IconProps } from './_utils/icon-component'\nexport const iconNames = ${JSON.stringify(icons.map(({ fileName }) => fileName.slice(5)))} as const\n${icons.map(({ fileName, componentName }) => `export { ${componentName} } from './${fileName}'`).join('\n')}\n`,
  )
  expected.set('icons.json', `${JSON.stringify(icons, null, 2)}\n`)
  return syncGeneratedIconFiles({ sourceRoot, expected, icons, check })
}
