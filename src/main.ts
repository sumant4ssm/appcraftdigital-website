import { ViteSSG } from 'vite-ssg'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import './styles/tokens.css'
import './styles/base.css'
import App from './App.vue'
import { routes } from './routes'

// hydration: the browser takes over the built page instead of drawing it again
// (vite-ssg's default is off). tests/hydration.test.ts checks every page matches.
export const createApp = ViteSSG(App, { routes }, undefined, { hydration: true })
