import { cleanup, render } from '@testing-library/react'
import { createRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'

import { iconComponents } from '../src/generated/react-catalog.js'
import {
  CheckSeal,
  Folder,
  Home,
  House,
  iconMetadata,
  Loader2,
  LoaderCircle,
  Search,
  Sparkles,
} from '../src/react/index.js'

afterEach(() => {
  cleanup()
})

const ALL_ENTRIES = iconMetadata.map((meta) => {
  const Component = iconComponents[meta.name]
  if (!Component) {
    throw new Error(`Missing compiled component for "${meta.name}"`)
  }
  return [meta.pascalName, Component] as const
})

describe('@amamo/icons React bindings', () => {
  it('renders all 63 curated icons cleanly in outline variant with no defs', () => {
    expect(ALL_ENTRIES).toHaveLength(63)
    expect(Home).toBe(House)
    expect(Loader2).toBe(LoaderCircle)
    for (const [name, Component] of ALL_ENTRIES) {
      expect(Component.displayName).toBe(name)
      const { container, unmount } = render(<Component variant="outline" />)
      const svg = container.querySelector('svg')
      expect(svg).not.toBeNull()
      expect(svg?.getAttribute('data-variant')).toBe('outline')
      expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24')
      expect(svg?.querySelector('defs')).toBeNull()
      expect(svg?.querySelector('[data-slot="bone"]')).not.toBeNull()
      unmount()
    }
  })

  it('renders all 24 curated icons cleanly in ink variant with wash gradient', () => {
    for (const [, Component] of ALL_ENTRIES) {
      const { container, unmount } = render(<Component variant="ink" />)
      const svg = container.querySelector('svg')
      expect(svg?.getAttribute('data-variant')).toBe('ink')
      expect(svg?.querySelector('defs')).not.toBeNull()
      expect(svg?.querySelector('[data-slot="wash"]')).not.toBeNull()
      expect(svg?.querySelector('[data-slot="bone"]')).not.toBeNull()
      unmount()
    }
  })

  it('keeps accent pure monochrome by default and activates cinnabar only when accent is enabled', () => {
    const { container, rerender } = render(<Sparkles variant="outline" />)
    const accentNodeDefault = container.querySelector('[data-slot="accent"]')
    expect(accentNodeDefault?.getAttribute('fill')).toBe('currentColor')

    rerender(<Sparkles accent variant="outline" />)
    const accentNodeEnabled = container.querySelector('[data-slot="accent"]')
    expect(accentNodeEnabled?.getAttribute('fill')).toContain('--icon-accent')

    rerender(<CheckSeal accent="#d4382c" variant="ink" />)
    const accentStroke = container.querySelector('[data-slot="accent"]')
    expect(accentStroke?.getAttribute('stroke')).toBe('#d4382c')
  })

  it('forwards native React 19 refs and semantic ARIA props', () => {
    const ref = createRef<SVGSVGElement>()
    const { container } = render(
      <Search id="docs-search-icon" label="Search docs" motion="ink-bloom" ref={ref} size={20} />,
    )
    const svg = container.querySelector('svg')
    expect(ref.current).toBe(svg)
    expect(svg?.getAttribute('role')).toBe('img')
    expect(svg?.getAttribute('aria-label')).toBe('Search docs')
    expect(svg?.getAttribute('data-icon-intent')).toBe('search or query content')
    expect(svg?.getAttribute('data-motion')).toBe('ink-bloom')
    expect(svg?.getAttribute('width')).toBe('20')
  })

  it('produces deterministic SSR markup with scoped gradient IDs', () => {
    const html = renderToStaticMarkup(<Folder id="hero-folder" variant="ink" />)
    expect(html).toContain('id="hero-folder-wash"')
    expect(html).toContain('url(#hero-folder-wash)')
    expect(html).toContain('aria-hidden="true"')
  })
})
