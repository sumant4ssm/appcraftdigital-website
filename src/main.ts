import { ViteSSG } from 'vite-ssg'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import './styles/tokens.css'
import './styles/base.css'
import App from './App.vue'
import { routes } from './routes'

export const createApp = ViteSSG(App, { routes })
