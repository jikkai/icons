import { describe, expect, it } from 'vitest'

import {
  DEFAULT_CINNABAR_VAR,
  DEFAULT_ICON_SIZE,
  DEFAULT_STROKE_WIDTH,
  iconDefinitions,
  iconMetadata,
  resolveIconA11y,
  resolveIconState,
} from '../src/core/index.js'

describe('@amamo/icons/core', () => {
  it('exports all 63 curated icon definitions and matching metadata', () => {
    const names = Object.keys(iconDefinitions).toSorted()
    expect(names).toHaveLength(63)
    expect(iconMetadata).toHaveLength(63)
    expect(iconMetadata.map((item) => item.name).toSorted()).toEqual(names)
  })

  it('defaults to decorative a11y when no label is given', () => {
    expect(resolveIconA11y({ intent: 'search content' })).toEqual({
      'aria-hidden': 'true',
    })
  })

  it('exposes role="img", aria-label, and data-icon-intent when label is provided', () => {
    expect(resolveIconA11y({ intent: 'search content', label: 'Search docs' })).toEqual({
      'aria-label': 'Search docs',
      'data-icon-intent': 'search content',
      role: 'img',
    })
  })

  it('resolves default monochrome outline state and explicit cinnabar accent', () => {
    const search = iconDefinitions.search
    expect(search).toBeDefined()
    if (!search) return

    const defaultState = resolveIconState(search)
    expect(defaultState.size).toBe(DEFAULT_ICON_SIZE)
    expect(defaultState.strokeWidth).toBe(DEFAULT_STROKE_WIDTH)
    expect(defaultState.variant).toBe('outline')
    expect(defaultState.hasAccent).toBe(false)
    expect(defaultState.accentColor).toBe('currentColor')
    expect(defaultState.dataAttrs['data-amamo-icon']).toBe('search')
    expect(defaultState.dataAttrs['data-variant']).toBe('outline')
    expect(defaultState.dataAttrs['data-accent']).toBeUndefined()

    const accented = resolveIconState(search, { accent: true, variant: 'ink' })
    expect(accented.hasAccent).toBe(true)
    expect(accented.accentColor).toBe(DEFAULT_CINNABAR_VAR)
    expect(accented.dataAttrs['data-accent']).toBe('true')
    expect(accented.dataAttrs['data-variant']).toBe('ink')

    const customAccent = resolveIconState(search, { accent: '#b91c1c' })
    expect(customAccent.accentColor).toBe('#b91c1c')
    expect(customAccent.cssVars['--icon-accent']).toBe('#b91c1c')
  })

  it('calculates absoluteStrokeWidth accurately across sizes', () => {
    const bell = iconDefinitions.bell
    expect(bell).toBeDefined()
    if (!bell) return

    const state = resolveIconState(bell, {
      absoluteStrokeWidth: true,
      size: 16,
      strokeWidth: 2,
    })
    expect(state.strokeWidth).toBe(3)
  })
})
