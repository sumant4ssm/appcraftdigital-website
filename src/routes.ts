import type { RouteRecordRaw } from 'vue-router'
import { apps } from './data/apps'
import AppPage from './pages/AppPage.vue'
import HomePage from './pages/HomePage.vue'

// One page per app at /<id>/, in list order; the build writes <id>/index.html.
export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  ...apps.map((app) => ({ path: `/${app.id}/`, component: AppPage, props: { id: app.id } })),
]
