---
name: amamo-icons
description: Use @amamo/icons — an ink-wash inspired, agent-native icon SDK with framework-agnostic primitives and React 19 bindings. Activate when selecting, importing, styling, or authoring icons in projects using @amamo/icons.
---

# `@amamo/icons` Agent Skill

`@amamo/icons` is a curated, original Chinese ink-wash ("数智新水墨") icon SDK inspired by Vercel UI SDK's primitive-first philosophy. It does **not** aim for 1:1 parity with `lucide-react`; every icon is crafted to strict 24×24 optical keylines and ships all three variants out of the box.

## Importing Icons

Prefer named imports from `@amamo/icons` (fully tree-shakeable) or per-icon subpaths for zero barrel parsing:

```tsx
import { Search, Sparkles, CheckSeal } from '@amamo/icons'
import { Bell } from '@amamo/icons/icons/bell'
// Optional CSS tokens & ink micro-interactions:
import '@amamo/icons/css'
```

## Available Variants & Props

Every icon supports the same uniform primitive API:

- `variant`:
  - `'outline'` (default) — Iron-wire uniform monoline (`strokeWidth={1.75}`) with one calibrated Qi-gap breathing break (`1.8px–2.2px` visual white space).
  - `'ink'` — Adds a soft directional/radial `currentColor` ink-wash gradient behind the iron-wire strokes (adapts automatically to light and dark themes).
- `accent`:
  - `false` (default) — Pure monochrome `currentColor`, blending cleanly into any UI theme.
  - `true` — Activates Cinnabar accent (`var(--icon-accent, #C83226)` / `#EE5346` in dark mode) on the icon's semantic focal slot.
  - `string` — Custom CSS color for the accent slot.
- `size`: `number | string` (default `24`).
- `strokeWidth`: `number | string` (default `1.75`, supports `1.5`–`2.25`).
- `absoluteStrokeWidth`: `boolean` — Preserves physical stroke width when scaled.
- `label`: `string` — Omit for decorative icons (`aria-hidden="true"`). Provide for standalone semantic icons to automatically emit `role="img"`, `aria-label`, and `data-icon-intent`.
- `motion`: `'none' | 'ink-draw' | 'ink-bloom' | 'seal-stamp'` (requires `@amamo/icons/css`).

## Checking the Curated Catalog

Never invent icon names. Always check [references/catalog.md](./references/catalog.md) for the exact list of exported components, subpath entries, intents, and keywords.

## Authoring a New Icon (Visual Rules)

When adding a new icon under `icons/<kebab-name>.svg` + `icons/<kebab-name>.json`:

1. `viewBox="0 0 24 24"`, aligned to the `20×20` optical ink area (`3..21` square, `2..22 × 3..20` horizontal, `r=8` circle).
2. Uniform monoline `data-slot="bone"` stroke with **at most 1 calibrated Qi-gap** (`3.6px–4.0px` endpoint center-to-center distance) placed along natural flow.
3. No hardcoded hex/rgb colors — use `currentColor` / `none` only.
4. Provide both required slots: `data-slot="bone"` and `data-slot="wash"` (plus optional `data-slot="accent"`).
5. Run `pnpm run check:svg` and `pnpm run build` to validate geometry and regenerate outputs & catalog.
