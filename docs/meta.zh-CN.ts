import { defineDirectory } from '@amamo/doctrine'

export default defineDirectory({
  items: [
    {
      description: '数智新水墨风格、面向人类与 AI Agent 的现代图标原语库。',
      icon: 'House',
      page: 'index',
      title: '首页',
    },
    { icon: 'Sparkles', page: 'icons', title: '图标目录' },
    { icon: 'Send', page: 'getting-started', title: '快速上手' },
    { icon: 'BookOpen', page: 'design-system', title: '水墨视觉规范' },
    { icon: 'SquareTerminal', page: 'agent-skill', title: 'Agent Skill' },
  ],
})
