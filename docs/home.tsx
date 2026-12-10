import type { IDoctrineComponents } from '@amamo/doctrine'

import { iconMetadata } from '../src/react/index.js'

const content = {
  en: {
    browseCta: `Browse all ${iconMetadata.length} icons`,
    cinnabarLabel: 'Cinnabar',
    description:
      'Uniform iron-wire geometry with calibrated breathing Qi-gaps and soft directional ink-wash gradients—engineered as framework-agnostic primitives for humans and AI coding agents.',
    eyebrow: `Curated Modern Shuimo · ${iconMetadata.length} handcrafted icons`,
    features: [
      {
        description:
          'Crisp monoline strokes (1.75px default, 1.5–2.25 adjustable) paired with a single calibrated Qi-gap per icon stay clean at 16px across any modern site.',
        title: 'Iron-Wire & Qi-Gap',
      },
      {
        description:
          'Every icon ships outline (iron-wire) and ink (soft fading currentColor wash gradient) at identical 24×24 optical bounds.',
        title: 'Two Native Variants',
      },
      {
        description:
          'Monochrome currentColor by default so nothing clashes; enable the accent prop explicitly to illuminate the focal slot with Cinnabar ink.',
        title: 'Explicit Cinnabar Accent',
      },
    ],
    getStarted: 'Getting started',
    included: [
      'Framework-agnostic @amamo/icons/core primitive layer',
      'RSC-safe React 19+ bindings with native ref forwarding',
      'Zero barrel overhead via @amamo/icons/icons/* subpaths',
      'Automatic decorative vs. semantic ARIA & data-icon-intent',
      'Bundled SKILL.md + auto-synced icon catalog for AI agents',
    ],
    installLabel: 'Install @amamo/icons',
    previewCaption: 'Live preview — toggle variants & Cinnabar accent',
    setupDescription:
      'Instead of shipping a sprawling 1:1 Lucide clone, @amamo/icons focuses on high-frequency UI essentials crafted to strict optical keylines and verified by automated SVG linting.',
    setupEyebrow: 'Primitive-first architecture',
    setupTitle: 'Built for interfaces and coding agents alike.',
    title: 'Restrained ink-wash icons, built as primitives.',
  },
  'zh-CN': {
    browseCta: `浏览全部 ${iconMetadata.length} 枚图标`,
    cinnabarLabel: '朱砂点睛',
    description:
      '以等宽铁线立骨，借一笔气口生韵，原生标配渐消水墨晕染双态与显式朱砂点睛；采用框架无关原语内核，为现代界面与 AI Coding Agent 而生。',
    eyebrow: `数智新水墨 · 精选 ${iconMetadata.length} 枚原创图标`,
    features: [
      {
        description:
          '坚持纯净等宽铁线（默认 1.75px，支持 1.5–2.25 自由调节）并保留克制的气口留白，在 16px 密集工具栏中同样利落百搭、绝不跳脱。',
        title: '铁线立骨 · 气口留白',
      },
      {
        description:
          '每枚图标首发即标配 outline（铁线白描）与 ink（渐消墨晕）双态，24×24 光学体量零跳变。',
        title: '双态同源 · 墨韵分阶',
      },
      {
        description:
          '默认全素墨 currentColor 融入任意站点配色；仅在显式开启 accent 属性时，于核心语义焦点点亮一抹印泥朱砂。',
        title: '显式朱砂 · 克制点睛',
      },
    ],
    getStarted: '快速上手',
    included: [
      '零依赖框架无关内核 @amamo/icons/core（预留多框架适配）',
      '原生兼容 React 19 与 React Server Components，零运行时样式库',
      '单图标独立子路径导出 @amamo/icons/icons/*，极致 Tree-shaking',
      '自动区分纯装饰与语义态 ARIA 及 data-icon-intent 意图属性',
      '随包内置 SKILL.md 与自动同步的图标语义目录，告别 Agent 幻觉',
    ],
    installLabel: '安装 @amamo/icons',
    previewCaption: '实时体验 — 切换双变体与显式朱砂点睛',
    setupDescription:
      '不做盲目堆砌的全量替代，也不做 fallback 妥协；聚焦高频常用 UI 与开发场景，每一枚图标都遵循统一光学基准并通过自动化 SVG 几何门禁校验。',
    setupEyebrow: '原语驱动架构',
    setupTitle: '面向人类开发者，也面向 AI Agent。',
    title: '等宽铁线立骨，一笔气口生韵。',
  },
} as const

export interface IHomeProps {
  components?: IDoctrineComponents
  locale: keyof typeof content
}

export function Home({ components, locale }: IHomeProps) {
  const copy = content[locale]
  const InstallTabs = components?.InstallTabs
  const HeroPreview = components?.HeroPreview

  return (
    <div className="amamo-home" data-slot="home">
      <section className="amamo-home-band">
        <div className="amamo-home-hero">
          <div className="amamo-home-copy">
            <p className="amamo-home-eyebrow">{copy.eyebrow}</p>
            <h1 className="amamo-home-title">{copy.title}</h1>
            <p className="amamo-home-desc">{copy.description}</p>
            <div className="amamo-home-actions">
              <a className="amamo-cta-primary" href="./icons/">
                <span>{copy.browseCta}</span>
                <span aria-hidden="true">→</span>
              </a>
              <a className="amamo-cta-ghost" href="./getting-started/">
                <span>{copy.getStarted}</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="amamo-hero-card">
            {HeroPreview && (
              <HeroPreview caption={copy.previewCaption} cinnabarLabel={copy.cinnabarLabel} />
            )}

            {InstallTabs && (
              <div className="doctrine-prose amamo-hero-install">
                <h2 className="sr-only">{copy.installLabel}</h2>
                <InstallTabs packageName="@amamo/icons" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="amamo-home-band">
        <ol className="amamo-home-features">
          {copy.features.map((feature, index) => (
            <li className="amamo-feature-card" key={feature.title}>
              <span aria-hidden="true" className="amamo-feature-num" data-pagefind-ignore>
                0{index + 1}
              </span>
              <h2 className="amamo-feature-title">{feature.title}</h2>
              <p className="amamo-feature-desc">{feature.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="amamo-home-arch">
        <div className="amamo-home-arch-copy">
          <p className="amamo-home-eyebrow">{copy.setupEyebrow}</p>
          <h2 className="amamo-home-arch-title">{copy.setupTitle}</h2>
          <p className="amamo-home-arch-desc">{copy.setupDescription}</p>
        </div>
        <ul className="amamo-home-checklist">
          {copy.included.map((item) => (
            <li className="amamo-home-check-item" key={item}>
              <span aria-hidden="true" className="amamo-check-dash">
                —
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
