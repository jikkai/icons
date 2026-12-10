import { defineDirectory } from '@amamo/doctrine'

export default defineDirectory({
  items: [
    {
      description: 'Ink-wash inspired, agent-native icon primitives for modern interfaces.',
      icon: 'House',
      page: 'index',
      title: 'Home',
    },
    { icon: 'Sparkles', page: 'icons', title: 'Icons' },
    { icon: 'Send', page: 'getting-started', title: 'Getting Started' },
    { icon: 'BookOpen', page: 'design-system', title: 'Design System' },
    { icon: 'SquareTerminal', page: 'agent-skill', title: 'Agent Skill' },
  ],
})
