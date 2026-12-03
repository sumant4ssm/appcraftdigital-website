import { ViteSSG } from 'vite-ssg'
import type { RouteRecordRaw } from 'vue-router'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import './styles/tokens.css'
import './styles/base.css'
import App from './App.vue'
import HomePage from './pages/HomePage.vue'

const routes: RouteRecordRaw[] = [{ path: '/', component: HomePage }]

export const createApp = ViteSSG(App, { routes })
