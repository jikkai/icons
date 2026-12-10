import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'tsdown'

export default defineConfig({
  clean: true,
  deps: {
    neverBundle: ['react', 'react/jsx-runtime'],
  },
  dts: true,
  entry: {
    'core/index': 'src/core/index.ts',
    'react/index': 'src/react/index.ts',
    'react/icons/*': 'src/generated/react/icons/*.ts',
  },
  format: ['esm'],
  onSuccess() {
    mkdirSync('dist', { recursive: true })
    copyFileSync('src/styles/motion.css', 'dist/styles.css')
    copyFileSync('src/generated/metadata.json', 'dist/metadata.json')
  },
  outDir: 'dist',
  platform: 'neutral',
  sourcemap: false,
  treeshake: true,
  tsconfig: 'tsconfig.build.json',
})
