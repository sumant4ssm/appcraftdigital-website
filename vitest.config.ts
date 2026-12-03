import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { define, vueOptions } from './vite.config'

export default defineConfig({
  plugins: [vue(vueOptions)],
  define,
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
  },
})
