# @amamo/icons

[English](README.md) | [简体中文](README.zh-CN.md)

数智新水墨风格、面向人类与 AI Agent 的现代图标原语库（框架无关内核 `@amamo/icons/core` + React 19+ 极薄适配层 `@amamo/icons`）。

## 特性

- **克制宋韵新水墨**：严格等宽铁线（默认 `1.75px`）+ 每枚 1 处经精确计算的呼吸气口，严格对齐 `24×24` 光学体量，小尺寸同样清冽百搭。
- **首发标配双变体**：全套原生支持 `outline`（铁线白描）与 `ink`（渐消水墨晕染）。
- **显式朱砂点睛**：默认全素墨 `currentColor`，仅显式传入 `accent` 时点亮印泥朱砂色。
- **框架无关内核 + Agent Skill**：借鉴 Vercel UI SDK 原语思路，兼容 React Server Components，支持单图标子路径按需导入，并内置 `skills/icons/SKILL.md`。

## 快速开始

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
      <CheckSeal variant="ink" accent label="已确认" />
    </>
  )
}
```

## 开发与校验

```sh
pnpm run check       # 全量门禁: oxfmt + check:svg + oxlint + tsrs + vitest + doctrine docs
pnpm run docs:dev    # 本地启动 @amamo/doctrine 文档站
pnpm run release     # 通过 @amamo/verso 原子更新版本并推送 v* Tag 触发 CI 发布
```

## 开源协议

[MIT](LICENSE)
