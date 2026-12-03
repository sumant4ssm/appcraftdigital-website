import { defineConfig } from 'vite'
import vue, { type Options as VueOptions } from '@vitejs/plugin-vue'
import type {} from 'vite-ssg'
import { finishBuild } from './scripts/finish-build.mjs'
import { apps } from './src/data/apps'

export const define = { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) }

// Pictures under /assets/ are files in public/: keep their addresses as they are.
export const vueOptions: VueOptions = { template: { transformAssetUrls: { includeAbsolute: false } } }

export default defineConfig({
  plugins: [vue(vueOptions)],
  define,
  ssgOptions: {
    // /applock-ultra/ is written as dist/applock-ultra/index.html, as today.
    dirStyle: 'nested',
    formatting: 'none',
    // 404/index.html -> 404.html, and sitemap.xml from the apps list.
    onFinished: () => finishBuild({ outDir: 'dist', apps }),
  },
})
