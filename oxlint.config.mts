import amamo from '@amamo/oxlint-config'

export default amamo({
  ignorePatterns: ['dist/**', 'docs-dist/**', 'src/generated/**'],
  node: true,
  react: true,
  rules: {
    'import/no-unassigned-import': ['warn', { allow: ['**/*.css'] }],
    'react/react-in-jsx-scope': 'off',
    'vitest/expect-expect': 'off',
  },
  test: 'vitest',
})
