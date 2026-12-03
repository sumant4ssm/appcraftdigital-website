import type { RouteRecordRaw } from 'vue-router'
import { apps } from './data/apps'
import AppPage from './pages/AppPage.vue'
import HomePage from './pages/HomePage.vue'
import NotFoundPage from './pages/NotFoundPage.vue'

// One page per app at /<id>/, in list order; the build writes <id>/index.html.
// /404 is built once and becomes 404.html (scripts/finish-build.mjs). GitHub
// Pages serves that file at any unknown address, where the page then starts
// with that address: the catch-all (not built, as it has a parameter) shows
// the 404 page there too, so the page keeps its content once it runs.
export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  ...apps.map((app) => ({ path: `/${app.id}/`, component: AppPage, props: { id: app.id } })),
  { path: '/404', component: NotFoundPage },
  { path: '/:pathMatch(.*)*', component: NotFoundPage },
]
