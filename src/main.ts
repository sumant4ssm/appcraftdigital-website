import { ViteSSG } from 'vite-ssg'
import type { RouteRecordRaw } from 'vue-router'
import App from './App.vue'
import HomePage from './pages/HomePage.vue'

const routes: RouteRecordRaw[] = [{ path: '/', component: HomePage }]

export const createApp = ViteSSG(App, { routes })
