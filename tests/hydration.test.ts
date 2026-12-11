// The built pages are taken over by the browser (hydration), not thrown away
// and drawn again. Vue does not repair attribute, class or style differences
// when it takes a page over, so the page the server builds and the page the
// browser draws must match, on every route and on every kind of screen.
import { createHead as clientHead } from '@unhead/vue/client'
import { createHead as serverHead } from '@unhead/vue/server'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { apps } from '../src/data/apps'
import { routes } from '../src/routes'
import { stubMedia, stubTouchScreen } from './helpers'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

async function appAt(path: string, head: ReturnType<typeof serverHead> | ReturnType<typeof clientHead>) {
  const app = createSSRApp(App)
  const router = createRouter({ history: createMemoryHistory(), routes })
  app.use(router).use(head)
  await router.push(path)
  await router.isReady()
  return app
}

describe('the app entry', () => {
  it('asks vite-ssg to take over the built page instead of drawing it again', async () => {
    vi.resetModules()
    const ViteSSG = vi.fn(() => () => {})
    vi.doMock('vite-ssg', () => ({ ViteSSG }))
    await import('../src/main')
    expect(ViteSSG).toHaveBeenCalledTimes(1)
    const [, routerOptions, , options] = ViteSSG.mock.calls[0] as unknown as [unknown, { routes: typeof routes }, unknown, { hydration?: boolean }]
    // resetModules gives main.ts its own copy of the routes: compare the addresses.
    expect(routerOptions.routes.map((r) => r.path)).toEqual(routes.map((r) => r.path))
    expect(options?.hydration).toBe(true)
    vi.doUnmock('vite-ssg')
  })
})

// [the page GitHub Pages serves, the address the browser is at]
const CASES: [string, string][] = [
  ['/', '/'],
  ['/', '/#apps'],
  ['/', '/index.html'],
  ...apps.map((a) => [`/${a.id}/`, `/${a.id}/`] as [string, string]),
  ...apps.map((a) => [`/${a.id}/`, `/${a.id}/index.html`] as [string, string]),
  ['/404', '/404'],
  ['/404', '/no/such/page/'],
  ['/404', `/${apps[0].id}/no-such-page`],
]
const SCREENS: [string, () => void][] = [
  ['a mouse screen', () => stubMedia([])],
  ['a touch screen', stubTouchScreen],
  ['reduced motion', () => stubMedia(['(prefers-reduced-motion: reduce)'])],
]

describe('the browser takes over the built page', () => {
  for (const [built, at] of CASES) {
    for (const [screen, stub] of SCREENS) {
      it(`${at} (built as ${built}) on ${screen}: same page, nothing redrawn`, async () => {
        const html = await renderToString(await appAt(built, serverHead()))
        stub()
        const root = document.createElement('div')
        root.id = 'app'
        root.innerHTML = html
        document.body.append(root)
        const h1 = root.querySelector('h1')
        const said: string[] = []
        const keep = (...args: unknown[]) => void said.push(args.map(String).join(' '))
        vi.spyOn(console, 'warn').mockImplementation(keep)
        vi.spyOn(console, 'error').mockImplementation(keep)

        ;(await appAt(at, clientHead())).mount(root)
        await flushPromises()

        expect(said.filter((s) => /hydration|mismatch/i.test(s))).toEqual([])
        expect(h1).not.toBeNull()
        expect(root.querySelector('h1')).toBe(h1)
      })
    }
  }
})
