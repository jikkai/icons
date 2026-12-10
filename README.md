# @amamo/icons

[English](README.md) | [简体中文](README.zh-CN.md)

An ink-wash inspired, agent-native icon SDK with framework-agnostic primitives (`@amamo/icons/core`) and React 19+ bindings (`@amamo/icons`).

## Features

- **Curated Modern Shuimo Craft**: Uniform monoline iron-wire strokes (`1.75px` default) with calibrated Qi-gap breathing breaks, strictly aligned to `24×24` optical bounds.
- **Two Built-In Variants**: Every icon ships `outline` (iron-wire with Qi-gap) and `ink` (soft fading `currentColor` wash gradient).
- **Explicit Cinnabar Accent**: Monochrome `currentColor` by default; pass `accent` explicitly to activate `--icon-accent`.
- **Framework-Agnostic Core + React 19**: Zero runtime style dependencies, RSC-safe rendering, per-icon subpath exports (`@amamo/icons/icons/*`), and bundled `skills/icons/SKILL.md`.

## Quick Start

```sh
pnpm add @amamo/icons
```

```tsx
import { Search, Sparkles, CheckSeal } from '@amamo/icons'
import '@amamo/icons/css'

export function Example() {
  return (
    <>
      <Search size={16} />
      <Sparkles variant="ink" size={24} />
      <CheckSeal variant="ink" accent label="Confirmed" />
    </>
  )
}
```

## Development

```sh
pnpm run check       # format:check + check:svg + lint + typecheck (tsrs) + test + docs:build
pnpm run docs:dev    # local @amamo/doctrine docs preview
pnpm run release     # @amamo/verso atomic version bump & v* tag push
```

## License

[MIT](LICENSE)
