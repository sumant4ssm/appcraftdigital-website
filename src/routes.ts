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
// GitHub Pages also serves each page at its file's own name (/index.html,
// /<id>/index.html): aliases, so the app shows the same page there (vite-ssg
// builds only the main paths). meta says which page it is, for the header and
// footer, so a missing address under an app (/<id>/xyz) stays a plain 404.
export const routes: RouteRecordRaw[] = [
  { path: '/', alias: '/index.html', component: HomePage, meta: { home: true } },
  ...apps.map((app) => ({
    path: `/${app.id}/`,
    alias: `/${app.id}/index.html`,
    component: AppPage,
    props: { id: app.id },
    meta: { app: app.id },
  })),
  { path: '/404', component: NotFoundPage },
  { path: '/:pathMatch(.*)*', component: NotFoundPage },
]
