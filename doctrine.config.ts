import { defineConfig } from '@amamo/doctrine'

export default defineConfig({
  components: './docs/components.tsx',
  copyright: 'copyright © 2026 白熱。',
  description: 'Ink-wash inspired, agent-native icon primitives with React 19 bindings.',
  githubUrl: 'https://github.com/jikkai/icons',
  iconLibrary: '@amamo/icons',
  locales: {
    default: 'en',
    labels: { en: 'English', 'zh-CN': '简体中文' },
    names: ['en', 'zh-CN'],
  },
  styles: './docs/theme.css',
  title: '@amamo/icons',
})
