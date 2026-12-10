import type { IconA11yAttributes } from './types.js'

export interface ResolveIconA11yOptions {
  readonly label?: string
  readonly intent?: string
}

/**
 * Compute ARIA and Agent-readable semantic attributes following Vercel UI SDK conventions:
 * - Decorative icons (no label) stay hidden from assistive tech and agent snapshots.
 * - Semantic icons (with label) expose role="img", aria-label, and data-icon-intent.
 */
export function resolveIconA11y(options: ResolveIconA11yOptions): IconA11yAttributes {
  const trimmed = options.label?.trim()
  if (!trimmed) {
    return {
      'aria-hidden': 'true',
    }
  }

  return {
    'aria-label': trimmed,
    ...(options.intent ? { 'data-icon-intent': options.intent } : {}),
    role: 'img',
  }
}
