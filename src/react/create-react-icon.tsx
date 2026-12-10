import type { CSSProperties, Ref, SVGProps } from 'react'

import type { IconCommonProps, IconDefinition } from '../core/index.js'
import { resolveIconState } from '../core/index.js'
import { renderIconDefs, renderIconNodes } from './render-nodes.js'

export interface AmamoIconProps
  extends
    Omit<SVGProps<SVGSVGElement>, 'accentHeight' | 'color' | 'ref' | 'strokeWidth'>,
    IconCommonProps {
  /** Primary ink color. Defaults to currentColor. */
  color?: string
  /** React 19 native ref prop forwarded to the underlying <svg> element. */
  ref?: Ref<SVGSVGElement>
}

export interface AmamoIconComponent {
  (props: AmamoIconProps): React.JSX.Element
  displayName?: string
  readonly iconDefinition: IconDefinition
}

/**
 * Create a thin, RSC-safe React 19 icon component from a framework-agnostic IconDefinition.
 */
export function createReactIcon(definition: IconDefinition): AmamoIconComponent {
  function AmamoIcon({
    absoluteStrokeWidth,
    accent,
    children,
    color = 'currentColor',
    id,
    label,
    motion,
    ref,
    size,
    strokeWidth,
    style,
    variant,
    ...rest
  }: AmamoIconProps): React.JSX.Element {
    const state = resolveIconState(definition, {
      absoluteStrokeWidth,
      accent,
      id,
      label,
      motion,
      size,
      strokeWidth,
      variant,
    })

    const mergedStyle: CSSProperties = {
      ...state.cssVars,
      ...style,
    }

    return (
      <svg
        color={color}
        fill="none"
        height={state.size}
        id={id}
        ref={ref}
        style={mergedStyle}
        viewBox={definition.viewBox}
        width={state.size}
        xmlns="http://www.w3.org/2000/svg"
        {...state.a11y}
        {...state.dataAttrs}
        {...rest}
      >
        {renderIconDefs(definition, state)}
        {renderIconNodes(definition, state)}
        {children}
      </svg>
    )
  }

  AmamoIcon.displayName = definition.pascalName
  AmamoIcon.iconDefinition = definition

  return AmamoIcon
}
