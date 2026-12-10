import type { IDoctrineComponents } from '@amamo/doctrine'
import { useState } from 'react'

import { iconComponents } from '../src/generated/react-catalog.js'
import type { IconCategory, IconMetadata, IconVariant } from '../src/react/index.js'
import {
  Bell,
  BookOpen,
  Check,
  CheckSeal,
  Copy,
  Folder,
  iconMetadata,
  Search,
  Send,
  Sparkles,
  SquareTerminal,
  Sun,
} from '../src/react/index.js'

const HERO_ICONS = [
  { Component: Search, name: 'Search' },
  { Component: Sparkles, name: 'Sparkles' },
  { Component: CheckSeal, name: 'CheckSeal' },
  { Component: Folder, name: 'Folder' },
  { Component: Bell, name: 'Bell' },
  { Component: Copy, name: 'Copy' },
  { Component: Send, name: 'Send' },
  { Component: SquareTerminal, name: 'SquareTerminal' },
  { Component: BookOpen, name: 'BookOpen' },
  { Component: Sun, name: 'Sun' },
] as const

const CATEGORY_META: readonly { readonly id: 'all' | IconCategory; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'action', label: 'Action' },
  { id: 'status', label: 'Status' },
  { id: 'document', label: 'Document' },
  { id: 'development', label: 'Development' },
  { id: 'layout', label: 'Layout' },
  { id: 'communication', label: 'Communication' },
  { id: 'ai', label: 'AI' },
]

interface HeroPreviewProps {
  readonly caption?: string
  readonly cinnabarLabel?: string
}

function HeroPreview({
  caption = 'Live preview — toggle variants & Cinnabar accent',
  cinnabarLabel = 'Cinnabar',
}: HeroPreviewProps) {
  const [variant, setVariant] = useState<IconVariant>('ink')
  const [accent, setAccent] = useState(false)

  return (
    <>
      <div className="amamo-hero-card-bar">
        <div className="amamo-segmented">
          {(['outline', 'ink'] as const).map((v) => (
            <button
              className="amamo-btn"
              data-active={variant === v}
              key={v}
              onClick={() => setVariant(v)}
              type="button"
            >
              {v}
            </button>
          ))}
        </div>
        <button
          className="amamo-accent-btn"
          data-active={accent}
          onClick={() => setAccent((v) => !v)}
          type="button"
        >
          <span aria-hidden="true" className="amamo-accent-dot" />
          <span>{cinnabarLabel}</span>
        </button>
      </div>

      <div className="amamo-hero-icons">
        {HERO_ICONS.map(({ Component, name }) => (
          <div className="amamo-hero-icon-cell" key={name} title={name}>
            <Component accent={accent} size={24} variant={variant} />
          </div>
        ))}
      </div>

      <p className="amamo-hero-caption">{caption}</p>
    </>
  )
}

function buildJsxSnippet(
  pascalName: string,
  variant: IconVariant,
  size: number,
  strokeWidth: number,
  accent: boolean,
): string {
  const props: string[] = []
  if (variant !== 'outline') props.push(`variant="${variant}"`)
  if (size !== 24) props.push(`size={${size}}`)
  if (strokeWidth !== 1.75) props.push(`strokeWidth={${strokeWidth}}`)
  if (accent) props.push('accent')
  return props.length > 0 ? `<${pascalName} ${props.join(' ')} />` : `<${pascalName} />`
}

function IconExplorer() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | IconCategory>('all')
  const [variant, setVariant] = useState<IconVariant>('ink')
  const [size, setSize] = useState<number>(24)
  const [strokeWidth, setStrokeWidth] = useState<number>(1.75)
  const [accent, setAccent] = useState<boolean>(false)
  const [selectedName, setSelectedName] = useState<string>(iconMetadata[0]?.name ?? 'search')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const normalized = query.trim().toLowerCase()
  const filtered = iconMetadata.filter((item) => {
    if (category !== 'all' && item.category !== category) return false
    if (!normalized) return true
    return (
      item.name.toLowerCase().includes(normalized) ||
      item.pascalName.toLowerCase().includes(normalized) ||
      item.zhName.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized) ||
      item.intent.toLowerCase().includes(normalized) ||
      item.keywords.some((kw) => kw.toLowerCase().includes(normalized))
    )
  })

  const selected: IconMetadata | undefined =
    iconMetadata.find((item) => item.name === selectedName) ?? filtered[0] ?? iconMetadata[0]

  const categoryCounts = new Map<string, number>()
  categoryCounts.set('all', iconMetadata.length)
  for (const item of iconMetadata) {
    categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1)
  }

  function copyText(key: string, text: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text).catch(() => undefined)
    }
    setCopiedKey(key)
    setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current))
    }, 1500)
  }

  function handleSelectAndCopy(item: IconMetadata): void {
    setSelectedName(item.name)
    copyText(
      `tile:${item.name}`,
      buildJsxSnippet(item.pascalName, variant, size, strokeWidth, accent),
    )
  }

  const SelectedComponent = selected ? iconComponents[selected.name] : undefined
  const jsxSnippet = selected
    ? buildJsxSnippet(selected.pascalName, variant, size, strokeWidth, accent)
    : ''
  const importSnippet = selected
    ? `import { ${selected.pascalName} } from '@amamo/icons/icons/${selected.name}'`
    : ''

  return (
    <div className="amamo-explorer not-prose">
      {/* Unified Search + Controls Bar */}
      <div className="amamo-control-panel">
        <div className="amamo-search-row">
          <Search className="amamo-search-icon" size={15} />
          <input
            aria-label="Filter icons"
            className="amamo-search-input"
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${iconMetadata.length} icons by name, Chinese, or keyword...`}
            type="search"
            value={query}
          />
          <span className="amamo-result-count">
            {filtered.length === iconMetadata.length
              ? `${iconMetadata.length}`
              : `${filtered.length} / ${iconMetadata.length}`}
          </span>
        </div>

        <div className="amamo-controls-row">
          <div className="amamo-controls-left">
            <div className="amamo-segmented">
              {(['outline', 'ink'] as const).map((v) => (
                <button
                  className="amamo-btn"
                  data-active={variant === v}
                  key={v}
                  onClick={() => setVariant(v)}
                  type="button"
                >
                  {v}
                </button>
              ))}
            </div>

            <button
              className="amamo-accent-btn"
              data-active={accent}
              onClick={() => setAccent((v) => !v)}
              type="button"
            >
              <span aria-hidden="true" className="amamo-accent-dot" />
              <span>Cinnabar</span>
            </button>
          </div>

          <div className="amamo-controls-right">
            <div className="amamo-size-group">
              {[16, 20, 24, 32].map((s) => (
                <button
                  className="amamo-size-btn"
                  data-active={size === s}
                  key={s}
                  onClick={() => setSize(s)}
                  type="button"
                >
                  {s}
                </button>
              ))}
            </div>

            <span aria-hidden="true" className="amamo-divider" />

            <label className="amamo-slider-label">
              <span>Stroke</span>
              <input
                className="amamo-range"
                max={2.25}
                min={1.5}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                step={0.25}
                type="range"
                value={strokeWidth}
              />
              <span className="amamo-slider-val">{strokeWidth.toFixed(2)}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Single-Row Underline Category Tabs */}
      <div className="amamo-tabs" role="tablist">
        {CATEGORY_META.map(({ id, label }) => {
          const count = categoryCounts.get(id) ?? 0
          if (id !== 'all' && count === 0) return null
          return (
            <button
              className="amamo-tab"
              data-active={category === id}
              key={id}
              onClick={() => setCategory(id)}
              role="tab"
              type="button"
            >
              <span>{label}</span>
              <span className="amamo-tab-count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Clean Compact Inspector */}
      {selected && SelectedComponent && (
        <div className="amamo-inspector">
          <div className="amamo-inspector-previews">
            {(['outline', 'ink'] as const).map((v) => (
              <button
                className="amamo-inspector-box"
                data-active={variant === v}
                key={v}
                onClick={() => setVariant(v)}
                type="button"
              >
                <SelectedComponent
                  accent={accent}
                  size={26}
                  strokeWidth={strokeWidth}
                  variant={v}
                />
                <span className="amamo-inspector-vlabel">{v}</span>
              </button>
            ))}
          </div>

          <div className="amamo-inspector-info">
            <div className="amamo-inspector-top">
              <strong className="amamo-inspector-title">{selected.pascalName}</strong>
              <span className="amamo-inspector-sep">·</span>
              <span className="amamo-inspector-zh">{selected.zhName}</span>
              <span className="amamo-inspector-cat">{selected.category}</span>
            </div>
            <p className="amamo-inspector-intent">{selected.intent}</p>
            <div className="amamo-inspector-snippets">
              <button
                className="amamo-snippet-btn"
                onClick={() => copyText('jsx', jsxSnippet)}
                type="button"
              >
                <span className="amamo-snippet-code">{jsxSnippet}</span>
                <span className="amamo-snippet-icon">
                  {copiedKey === 'jsx' ? <Check size={13} /> : <Copy size={13} />}
                </span>
              </button>
              <button
                className="amamo-snippet-btn"
                onClick={() => copyText('import', importSnippet)}
                type="button"
              >
                <span className="amamo-snippet-code">@amamo/icons/icons/{selected.name}</span>
                <span className="amamo-snippet-icon">
                  {copiedKey === 'import' ? <Check size={13} /> : <Copy size={13} />}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Icon Grid */}
      {filtered.length === 0 ? (
        <div className="amamo-empty">No matching icons for &ldquo;{query}&rdquo;.</div>
      ) : (
        <div className="amamo-grid">
          {filtered.map((item) => {
            const IconComponent = iconComponents[item.name]
            if (!IconComponent) return null
            const isCopied = copiedKey === `tile:${item.name}`
            const isSelected = selected?.name === item.name

            return (
              <button
                className="amamo-tile"
                data-selected={isSelected}
                key={item.name}
                onClick={() => handleSelectAndCopy(item)}
                title={`Copy <${item.pascalName} />`}
                type="button"
              >
                <div className="amamo-tile-icon">
                  <IconComponent
                    accent={accent}
                    size={size}
                    strokeWidth={strokeWidth}
                    variant={variant}
                  />
                </div>
                <div className="amamo-tile-labels">
                  <div className="amamo-tile-name">{isCopied ? 'Copied' : item.pascalName}</div>
                  <div className="amamo-tile-zh">{item.zhName}</div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default {
  HeroPreview,
  IconExplorer,
} satisfies IDoctrineComponents
