import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parseSync } from 'svgson'

const ICONS_DIR = path.resolve(process.cwd(), 'icons')
const ALLOWED_TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon'])
const ALLOWED_SLOTS = new Set(['bone', 'wash', 'accent'])
const ALLOWED_CATEGORIES = new Set([
  'navigation',
  'action',
  'status',
  'document',
  'development',
  'ai',
  'communication',
  'layout',
])
const HARDCODED_COLOR_PATTERN = /#[0-9a-fA-F]{3,8}|rgb\(|rgba\(|hsl\(|hsla\(/

interface RawIconMeta {
  name?: unknown
  pascalName?: unknown
  aliases?: unknown
  zhName?: unknown
  category?: unknown
  keywords?: unknown
  intent?: unknown
  washGradient?: unknown
}

function validateWashGradient(gradient: unknown, file: string, errors: string[]): void {
  if (!gradient || typeof gradient !== 'object') {
    errors.push(`${file}: missing washGradient object`)
    return
  }
  const record = gradient as Record<string, unknown>
  if (record.type === 'linear') {
    for (const key of ['x1', 'y1', 'x2', 'y2']) {
      if (typeof record[key] !== 'string') {
        errors.push(`${file}: linear washGradient missing string "${key}"`)
      }
    }
    return
  }
  if (record.type === 'radial') {
    for (const key of ['cx', 'cy', 'r']) {
      if (typeof record[key] !== 'string') {
        errors.push(`${file}: radial washGradient missing string "${key}"`)
      }
    }
    return
  }
  errors.push(`${file}: washGradient.type must be "linear" or "radial"`)
}

function lintIcons(): void {
  const entries = readdirSync(ICONS_DIR).toSorted()
  const svgFiles = entries.filter((name) => name.endsWith('.svg'))
  const jsonFiles = new Set(entries.filter((name) => name.endsWith('.json')))
  const seenNames = new Set<string>()
  const seenPascalNames = new Set<string>()
  const errors: string[] = []

  if (svgFiles.length === 0) {
    errors.push('icons/: no SVG source files found')
  }

  for (const svgFile of svgFiles) {
    const baseName = svgFile.slice(0, -4)
    const jsonFile = `${baseName}.json`

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(baseName)) {
      errors.push(`${svgFile}: filename must be kebab-case`)
    }

    if (!jsonFiles.has(jsonFile)) {
      errors.push(`${svgFile}: missing matching metadata file ${jsonFile}`)
      continue
    }

    // Validate JSON metadata
    const metaRaw = readFileSync(path.join(ICONS_DIR, jsonFile), 'utf8')
    let meta: RawIconMeta
    try {
      meta = JSON.parse(metaRaw) as RawIconMeta
    } catch {
      errors.push(`${jsonFile}: invalid JSON`)
      continue
    }

    if (meta.name !== baseName) {
      errors.push(`${jsonFile}: "name" must match filename "${baseName}"`)
    }
    if (typeof meta.pascalName !== 'string' || !/^[A-Z][A-Za-z0-9]*$/.test(meta.pascalName)) {
      errors.push(`${jsonFile}: "pascalName" must be PascalCase`)
    } else if (seenPascalNames.has(meta.pascalName)) {
      errors.push(`${jsonFile}: duplicate pascalName "${meta.pascalName}"`)
    } else {
      seenPascalNames.add(meta.pascalName)
    }

    if (meta.aliases !== undefined) {
      if (
        !Array.isArray(meta.aliases) ||
        !meta.aliases.every((a) => typeof a === 'string' && /^[A-Z][A-Za-z0-9]*$/.test(a))
      ) {
        errors.push(`${jsonFile}: "aliases" must be an array of PascalCase strings`)
      } else {
        for (const alias of meta.aliases) {
          if (seenPascalNames.has(alias)) {
            errors.push(`${jsonFile}: duplicate export alias "${alias}"`)
          } else {
            seenPascalNames.add(alias)
          }
        }
      }
    }

    if (seenNames.has(baseName)) {
      errors.push(`${jsonFile}: duplicate icon name "${baseName}"`)
    }
    seenNames.add(baseName)

    if (typeof meta.zhName !== 'string' || meta.zhName.trim().length === 0) {
      errors.push(`${jsonFile}: "zhName" must be a non-empty string`)
    }
    if (typeof meta.category !== 'string' || !ALLOWED_CATEGORIES.has(meta.category)) {
      errors.push(`${jsonFile}: invalid "category"`)
    }
    if (
      !Array.isArray(meta.keywords) ||
      meta.keywords.length === 0 ||
      !meta.keywords.every((k) => typeof k === 'string' && k.trim().length > 0)
    ) {
      errors.push(`${jsonFile}: "keywords" must be a non-empty string array`)
    }
    if (typeof meta.intent !== 'string' || meta.intent.trim().length === 0) {
      errors.push(`${jsonFile}: "intent" must be a non-empty string`)
    }
    validateWashGradient(meta.washGradient, jsonFile, errors)

    // Validate SVG source
    const svgRaw = readFileSync(path.join(ICONS_DIR, svgFile), 'utf8')
    if (HARDCODED_COLOR_PATTERN.test(svgRaw)) {
      errors.push(`${svgFile}: hardcoded color detected; use "currentColor" or "none"`)
    }
    if (/<(script|style|text|image|foreignObject)\b/i.test(svgRaw)) {
      errors.push(`${svgFile}: forbidden SVG tag detected`)
    }
    if (/\bstyle\s*=/.test(svgRaw)) {
      errors.push(`${svgFile}: inline style attributes are forbidden`)
    }

    const ast = parseSync(svgRaw)
    if (ast.name !== 'svg') {
      errors.push(`${svgFile}: root element must be <svg>`)
      continue
    }
    if (ast.attributes.viewBox !== '0 0 24 24') {
      errors.push(`${svgFile}: viewBox must be "0 0 24 24"`)
    }

    const foundSlots = new Set<string>()
    for (const child of ast.children) {
      if (!ALLOWED_TAGS.has(child.name)) {
        errors.push(`${svgFile}: unsupported child tag <${child.name}>`)
        continue
      }
      const slot = child.attributes['data-slot']
      if (!slot || !ALLOWED_SLOTS.has(slot)) {
        errors.push(`${svgFile}: <${child.name}> must specify valid data-slot`)
        continue
      }
      foundSlots.add(slot)
    }

    for (const requiredSlot of ['bone', 'wash']) {
      if (!foundSlots.has(requiredSlot)) {
        errors.push(`${svgFile}: missing required data-slot="${requiredSlot}" for 2-variant parity`)
      }
    }
  }

  for (const jsonFile of jsonFiles) {
    const baseName = jsonFile.slice(0, -5)
    if (!svgFiles.includes(`${baseName}.svg`)) {
      errors.push(`${jsonFile}: orphan metadata file with no matching .svg`)
    }
  }

  if (errors.length > 0) {
    console.error(`SVG lint failed with ${errors.length} error(s):`)
    for (const message of errors) {
      console.error(`  - ${message}`)
    }
    process.exitCode = 1
    return
  }

  console.log(`SVG lint passed (${svgFiles.length} icons verified).`)
}

lintIcons()
