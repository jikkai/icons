import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { optimize } from 'svgo'
import { parseSync } from 'svgson'

import type {
  IconCategory,
  IconDefinition,
  IconMetadata,
  IconNode,
  IconSlot,
  IconTag,
  IconVariant,
  IconWashGradient,
} from '../src/core/types.js'

const ROOT = process.cwd()
const ICONS_DIR = path.join(ROOT, 'icons')
const GENERATED_DIR = path.join(ROOT, 'src', 'generated')
const GENERATED_ICONS_DIR = path.join(GENERATED_DIR, 'icons')
const GENERATED_REACT_ICONS_DIR = path.join(GENERATED_DIR, 'react', 'icons')
const SKILL_CATALOG_PATH = path.join(ROOT, 'skills', 'icons', 'references', 'catalog.md')

const GEOMETRY_ATTR_MAP: Record<string, string> = {
  cx: 'cx',
  cy: 'cy',
  d: 'd',
  height: 'height',
  points: 'points',
  r: 'r',
  rx: 'rx',
  ry: 'ry',
  width: 'width',
  x: 'x',
  x1: 'x1',
  x2: 'x2',
  y: 'y',
  y1: 'y1',
  y2: 'y2',
}

interface RawMetaFile {
  name: string
  pascalName: string
  aliases?: string[]
  zhName: string
  category: IconCategory
  keywords: string[]
  intent: string
  washGradient: IconWashGradient
}

function parseVariants(raw: string | undefined): readonly IconVariant[] | undefined {
  if (!raw) return undefined
  const parsed = raw
    .split(',')
    .map((part) => part.trim())
    .filter((part): part is IconVariant => part === 'outline' || part === 'ink')
  return parsed.length > 0 ? parsed : undefined
}

function parseNumberAttr(raw: string | undefined): number | undefined {
  if (!raw) return undefined
  const num = Number.parseFloat(raw)
  return Number.isFinite(num) ? num : undefined
}

function parseSvgNodes(svgRaw: string): IconNode[] {
  const optimized = optimize(svgRaw, {
    multipass: false,
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            cleanupIds: false,
            collapseGroups: false,
            convertPathData: { floatPrecision: 2 },
            convertShapeToPath: false,
            mergePaths: false,
            removeUnknownsAndDefaults: false,
          },
        },
      },
    ],
  })

  const ast = parseSync(optimized.data)
  const nodes: IconNode[] = []

  for (const child of ast.children) {
    const slot = child.attributes['data-slot'] as IconSlot | undefined
    if (!slot) continue

    const attrs: Record<string, string | number> = {}
    for (const [key, value] of Object.entries(child.attributes)) {
      const mapped = GEOMETRY_ATTR_MAP[key]
      if (!mapped) continue
      const numeric = Number(value)
      attrs[mapped] =
        key !== 'd' && key !== 'points' && value.trim() !== '' && Number.isFinite(numeric)
          ? numeric
          : value
    }

    const paint = child.attributes['data-paint'] as 'stroke' | 'fill' | 'both' | undefined
    const variants = parseVariants(child.attributes['data-variants'])
    const strokeWidthOffset = parseNumberAttr(child.attributes['data-sw-offset'])
    const strokeWidthScale = parseNumberAttr(child.attributes['data-sw-scale'])

    const node: IconNode = {
      attrs,
      slot,
      tag: child.name as IconTag,
      ...(variants ? { variants } : {}),
      ...(paint ? { paint } : {}),
      ...(typeof strokeWidthOffset === 'number' ? { strokeWidthOffset } : {}),
      ...(typeof strokeWidthScale === 'number' ? { strokeWidthScale } : {}),
    }

    nodes.push(node)
  }

  return nodes
}

function buildSkillCatalogMarkdown(metadataList: readonly IconMetadata[]): string {
  const lines = [
    '# `@amamo/icons` Catalog Reference',
    '',
    'Auto-generated from `icons/*.svg` and `icons/*.json`. Do not edit manually.',
    '',
    `Total curated icons: **${metadataList.length}**`,
    '',
    '| Component | Subpath | 中文意象 | Category | Intent | Keywords |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
  ]

  for (const item of metadataList) {
    lines.push(
      `| \`${item.pascalName}\` | \`@amamo/icons/icons/${item.name}\` | ${item.zhName} | \`${item.category}\` | ${item.intent} | ${item.keywords.join(', ')} |`,
    )
  }

  lines.push('')
  return lines.join('\n')
}

function compileIcons(): void {
  rmSync(GENERATED_DIR, { force: true, recursive: true })
  mkdirSync(GENERATED_ICONS_DIR, { recursive: true })
  mkdirSync(GENERATED_REACT_ICONS_DIR, { recursive: true })
  mkdirSync(path.dirname(SKILL_CATALOG_PATH), { recursive: true })

  const svgFiles = readdirSync(ICONS_DIR)
    .filter((name) => name.endsWith('.svg'))
    .toSorted()

  const definitions: IconDefinition[] = []
  const metadataList: IconMetadata[] = []

  for (const svgFile of svgFiles) {
    const baseName = svgFile.slice(0, -4)
    const svgRaw = readFileSync(path.join(ICONS_DIR, svgFile), 'utf8')
    const meta = JSON.parse(
      readFileSync(path.join(ICONS_DIR, `${baseName}.json`), 'utf8'),
    ) as RawMetaFile

    const nodes = parseSvgNodes(svgRaw)
    const definition: IconDefinition = {
      ...(meta.aliases && meta.aliases.length > 0 ? { aliases: meta.aliases } : {}),
      category: meta.category,
      intent: meta.intent,
      keywords: meta.keywords,
      name: meta.name,
      nodes,
      pascalName: meta.pascalName,
      viewBox: '0 0 24 24',
      washGradient: meta.washGradient,
      zhName: meta.zhName,
    }

    definitions.push(definition)
    metadataList.push({
      ...(meta.aliases && meta.aliases.length > 0 ? { aliases: meta.aliases } : {}),
      category: meta.category,
      intent: meta.intent,
      keywords: meta.keywords,
      name: meta.name,
      pascalName: meta.pascalName,
      zhName: meta.zhName,
    })

    const defVarName = `${meta.pascalName.charAt(0).toLowerCase()}${meta.pascalName.slice(1)}Icon`

    // 1. Framework-agnostic definition module
    writeFileSync(
      path.join(GENERATED_ICONS_DIR, `${baseName}.ts`),
      `// Auto-generated by scripts/compile-icons.ts. Do not edit manually.
import type { IconDefinition } from '../../core/types.js'
import { defineIcon } from '../../core/define-icon.js'

export const ${defVarName}: IconDefinition = defineIcon(${JSON.stringify(definition, null, 2)})
`,
    )

    // 2. Per-icon React component module (@amamo/icons/icons/<name>)
    writeFileSync(
      path.join(GENERATED_REACT_ICONS_DIR, `${baseName}.ts`),
      `// Auto-generated by scripts/compile-icons.ts. Do not edit manually.
import type { AmamoIconComponent } from '../../../react/create-react-icon.js'
import { createReactIcon } from '../../../react/create-react-icon.js'
import { ${defVarName} } from '../../icons/${baseName}.js'

export const ${meta.pascalName}: AmamoIconComponent = createReactIcon(${defVarName})
export { ${defVarName} }
export default ${meta.pascalName}
`,
    )
  }

  // 3. Core barrel index
  const coreImports = definitions
    .map((d) => {
      const defVar = `${d.pascalName.charAt(0).toLowerCase()}${d.pascalName.slice(1)}Icon`
      return `import { ${defVar} } from './icons/${d.name}.js'`
    })
    .join('\n')

  const coreDefExports = definitions
    .map((d) => `${d.pascalName.charAt(0).toLowerCase()}${d.pascalName.slice(1)}Icon`)
    .join(',\n  ')

  const coreMapEntries = definitions
    .map(
      (d) => `  '${d.name}': ${d.pascalName.charAt(0).toLowerCase()}${d.pascalName.slice(1)}Icon,`,
    )
    .join('\n')

  writeFileSync(
    path.join(GENERATED_DIR, 'core-index.ts'),
    `// Auto-generated by scripts/compile-icons.ts. Do not edit manually.
import type { IconDefinition, IconMetadata } from '../core/types.js'
${coreImports}

export {
  ${coreDefExports},
}

export const iconDefinitions: Readonly<Record<string, IconDefinition>> = {
${coreMapEntries}
}

export const iconMetadata: readonly IconMetadata[] = ${JSON.stringify(metadataList, null, 2)}
`,
  )

  // 4. React barrel index (includes optional component aliases)
  const reactExports = definitions
    .flatMap((d) => {
      const lines = [`export { ${d.pascalName} } from './react/icons/${d.name}.js'`]
      for (const alias of d.aliases ?? []) {
        lines.push(`export { ${d.pascalName} as ${alias} } from './react/icons/${d.name}.js'`)
      }
      return lines
    })
    .join('\n')

  writeFileSync(
    path.join(GENERATED_DIR, 'react-index.ts'),
    `// Auto-generated by scripts/compile-icons.ts. Do not edit manually.
${reactExports}
`,
  )

  // 4b. React catalog map (separate module so regular barrel imports stay tree-shakeable)
  const catalogImports = definitions
    .map((d) => `import { ${d.pascalName} } from './react/icons/${d.name}.js'`)
    .join('\n')
  const catalogEntries = definitions.map((d) => `  '${d.name}': ${d.pascalName},`).join('\n')

  writeFileSync(
    path.join(GENERATED_DIR, 'react-catalog.ts'),
    `// Auto-generated by scripts/compile-icons.ts. Do not edit manually.
import type { AmamoIconComponent } from '../react/create-react-icon.js'
${catalogImports}

export const iconComponents: Readonly<Record<string, AmamoIconComponent>> = {
${catalogEntries}
}
`,
  )

  // 5. Machine-readable metadata JSON
  writeFileSync(
    path.join(GENERATED_DIR, 'metadata.json'),
    `${JSON.stringify(metadataList, null, 2)}\n`,
  )

  // 6. Auto-sync Agent Skill catalog reference
  writeFileSync(SKILL_CATALOG_PATH, buildSkillCatalogMarkdown(metadataList))

  console.log(
    `Compiled ${definitions.length} icons into src/generated/ and synced Agent Skill catalog.`,
  )
}

compileIcons()
