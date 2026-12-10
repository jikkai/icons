export type IconVariant = 'outline' | 'ink'

export type IconMotion = 'none' | 'ink-draw' | 'ink-bloom'

export type IconSlot = 'bone' | 'wash' | 'accent'

export type IconTag = 'path' | 'circle' | 'rect' | 'line' | 'polyline' | 'polygon'

export type IconCategory =
  | 'navigation'
  | 'action'
  | 'status'
  | 'document'
  | 'development'
  | 'ai'
  | 'communication'
  | 'layout'

export type IconAccent = boolean | string

export interface IconNode {
  readonly tag: IconTag
  readonly attrs: Readonly<Record<string, string | number>>
  readonly slot: IconSlot
  readonly variants?: readonly IconVariant[]
  readonly paint?: 'stroke' | 'fill' | 'both'
  readonly strokeWidthOffset?: number
  readonly strokeWidthScale?: number
}

export type IconWashGradient =
  | {
      readonly type: 'linear'
      readonly x1: string
      readonly y1: string
      readonly x2: string
      readonly y2: string
    }
  | {
      readonly type: 'radial'
      readonly cx: string
      readonly cy: string
      readonly r: string
    }

export interface IconMetadata {
  readonly name: string
  readonly pascalName: string
  readonly aliases?: readonly string[]
  readonly zhName: string
  readonly category: IconCategory
  readonly keywords: readonly string[]
  readonly intent: string
}

export interface IconDefinition extends IconMetadata {
  readonly viewBox: string
  readonly washGradient: IconWashGradient
  readonly nodes: readonly IconNode[]
}

export interface IconCommonProps {
  /** Icon width and height in px or CSS length. Defaults to 24. */
  size?: number | string
  /** Uniform monoline stroke width. Defaults to 1.75. */
  strokeWidth?: number | string
  /** Keep visual stroke width constant across different icon sizes. */
  absoluteStrokeWidth?: boolean
  /** Visual variant: 'outline' (铁线白描) or 'ink' (水墨晕染). Defaults to 'outline'. */
  variant?: IconVariant
  /** Explicitly enable Cinnabar accent (true uses --icon-accent, or pass any CSS color). Defaults to false (pure monochrome). */
  accent?: IconAccent
  /** Accessible semantic label. When omitted, the icon is treated as decorative (aria-hidden="true"). */
  label?: string
  /** Optional CSS micro-interaction preset (requires @amamo/icons/css). */
  motion?: IconMotion
  /** Optional SVG element id; also scopes internal gradient/mask defs IDs when provided. */
  id?: string
}

export interface IconA11yAttributes {
  readonly 'aria-hidden'?: 'true'
  readonly 'aria-label'?: string
  readonly 'data-icon-intent'?: string
  readonly role?: 'img'
}

export interface ResolvedIconState {
  readonly size: number | string
  readonly strokeWidth: number
  readonly variant: IconVariant
  readonly hasAccent: boolean
  readonly accentColor: string
  readonly washGradientId: string
  readonly a11y: IconA11yAttributes
  readonly dataAttrs: Readonly<Record<string, string | undefined>>
  readonly cssVars: Readonly<Record<string, string>>
}
