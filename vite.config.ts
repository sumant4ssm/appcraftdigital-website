import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import type {} from 'vite-ssg'

export default defineConfig({
  plugins: [vue()],
  ssgOptions: {
    // /applock-ultra/ is written as dist/applock-ultra/index.html, as today.
    dirStyle: 'nested',
    formatting: 'none',
  },
})
