import type {
  IconCommonProps,
  IconDefinition,
  IconNode,
  IconVariant,
  ResolvedIconState,
} from './types.js'
import { resolveIconA11y } from './a11y.js'

export const DEFAULT_ICON_SIZE = 24
export const DEFAULT_STROKE_WIDTH = 1.75
export const DEFAULT_CINNABAR_VAR = 'var(--icon-accent, #C83226)'

/**
 * Declare a framework-agnostic @amamo/icons primitive.
 * Mirrors the definePrimitive philosophy of Vercel UI SDK so any framework adapter
 * (React, Vue, Svelte, Web Components) renders identical geometry, slots, and semantics.
 */
export function defineIcon<const T extends IconDefinition>(definition: T): T {
  return Object.freeze(definition)
}

function parseNumeric(value: number | string | undefined, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

export function resolveIconState(
  definition: IconDefinition,
  props: IconCommonProps = {},
): ResolvedIconState {
  const size = props.size ?? DEFAULT_ICON_SIZE
  const rawStroke = parseNumeric(props.strokeWidth, DEFAULT_STROKE_WIDTH)
  const numericSize = parseNumeric(size, DEFAULT_ICON_SIZE)

  const computedStroke =
    props.absoluteStrokeWidth && numericSize > 0
      ? Math.round(((rawStroke * 24) / numericSize) * 100) / 100
      : rawStroke

  const variant: IconVariant = props.variant ?? 'outline'
  const hasAccent = Boolean(props.accent)
  const accentColor =
    typeof props.accent === 'string'
      ? props.accent
      : hasAccent
        ? DEFAULT_CINNABAR_VAR
        : 'currentColor'

  const baseId = props.id ? props.id : `amamo-${definition.name}`
  const washGradientId = `${baseId}-wash`

  const a11y = resolveIconA11y({
    intent: definition.intent,
    label: props.label,
  })

  const dataAttrs: Record<string, string | undefined> = {
    'data-amamo-icon': definition.name,
    'data-variant': variant,
  }
  if (hasAccent) dataAttrs['data-accent'] = 'true'
  if (props.motion && props.motion !== 'none') dataAttrs['data-motion'] = props.motion

  const cssVars: Record<string, string> = {
    '--icon-stroke-width': String(computedStroke),
  }
  if (typeof props.accent === 'string') {
    cssVars['--icon-accent'] = props.accent
  }

  return {
    a11y,
    accentColor,
    cssVars,
    dataAttrs,
    hasAccent,
    size,
    strokeWidth: computedStroke,
    variant,
    washGradientId,
  }
}

export function isNodeActiveInVariant(node: IconNode, variant: IconVariant): boolean {
  if (node.variants) return node.variants.includes(variant)

  switch (node.slot) {
    case 'bone':
    case 'accent': {
      return true
    }
    case 'wash': {
      return variant === 'ink'
    }
  }
}

export function computeNodeStrokeWidth(node: IconNode, baseStrokeWidth: number): number {
  let width = baseStrokeWidth
  if (typeof node.strokeWidthScale === 'number') {
    width *= node.strokeWidthScale
  }
  if (typeof node.strokeWidthOffset === 'number') {
    width += node.strokeWidthOffset
  }
  return Math.round(Math.max(width, 0.5) * 100) / 100
}
