import type { ReactNode } from 'react'
import { createElement } from 'react'

import type { IconDefinition, IconNode, ResolvedIconState } from '../core/index.js'
import { computeNodeStrokeWidth, isNodeActiveInVariant } from '../core/index.js'

function renderPrimitiveElement(
  node: IconNode,
  key: string,
  extraProps: Record<string, string | number | undefined>,
): ReactNode {
  return createElement(node.tag, {
    ...node.attrs,
    ...extraProps,
    key,
  })
}

export function renderIconDefs(
  definition: IconDefinition,
  state: ResolvedIconState,
): ReactNode | null {
  if (state.variant !== 'ink') return null

  const grad = definition.washGradient
  const stops = [
    <stop
      key="0"
      offset="0%"
      stopColor="currentColor"
      stopOpacity="var(--icon-wash-start, 0.34)"
    />,
    <stop key="1" offset="56%" stopColor="currentColor" stopOpacity="var(--icon-wash-mid, 0.14)" />,
    <stop key="2" offset="100%" stopColor="currentColor" stopOpacity="var(--icon-wash-end, 0)" />,
  ]

  if (grad.type === 'radial') {
    return (
      <defs>
        <radialGradient cx={grad.cx} cy={grad.cy} id={state.washGradientId} r={grad.r}>
          {stops}
        </radialGradient>
      </defs>
    )
  }

  return (
    <defs>
      <linearGradient id={state.washGradientId} x1={grad.x1} x2={grad.x2} y1={grad.y1} y2={grad.y2}>
        {stops}
      </linearGradient>
    </defs>
  )
}

export function renderIconNodes(definition: IconDefinition, state: ResolvedIconState): ReactNode[] {
  const elements: ReactNode[] = []

  for (const [index, node] of definition.nodes.entries()) {
    if (!isNodeActiveInVariant(node, state.variant)) continue

    const sw = computeNodeStrokeWidth(node, state.strokeWidth)
    const key = `${node.slot}-${index}`

    if (node.slot === 'wash') {
      elements.push(
        renderPrimitiveElement(node, key, {
          'data-slot': 'wash',
          fill: `url(#${state.washGradientId})`,
          stroke: 'none',
        }),
      )
      continue
    }

    if (node.slot === 'accent') {
      const paint = node.paint ?? 'stroke'
      elements.push(
        renderPrimitiveElement(node, key, {
          'data-slot': 'accent',
          fill: paint === 'fill' || paint === 'both' ? state.accentColor : 'none',
          stroke: paint === 'stroke' || paint === 'both' ? state.accentColor : 'none',
          strokeLinecap: paint === 'stroke' || paint === 'both' ? 'round' : undefined,
          strokeLinejoin: paint === 'stroke' || paint === 'both' ? 'round' : undefined,
          strokeWidth: paint === 'stroke' || paint === 'both' ? sw : undefined,
        }),
      )
      continue
    }

    // Default: bone (iron-wire monoline)
    const paint = node.paint ?? 'stroke'
    elements.push(
      renderPrimitiveElement(node, key, {
        'data-slot': 'bone',
        fill: paint === 'fill' || paint === 'both' ? 'currentColor' : 'none',
        stroke: paint === 'stroke' || paint === 'both' ? 'currentColor' : 'none',
        strokeLinecap: paint === 'stroke' || paint === 'both' ? 'round' : undefined,
        strokeLinejoin: paint === 'stroke' || paint === 'both' ? 'round' : undefined,
        strokeWidth: paint === 'stroke' || paint === 'both' ? sw : undefined,
      }),
    )
  }

  return elements
}
