// Every app in the list gets a page at /<id>/, and on it the footer keeps
// master's column of that app's own documents.
import { createHead } from '@unhead/vue/client'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { appById, apps } from '../src/data/apps'
import { legalLinks } from '../src/data/legal'
import { routes } from '../src/routes'

async function at(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router, createHead()] } })
  await flushPromises()
  return wrapper
}

describe('routes', () => {
  it('has the home page, one page per app in list order, and the 404 page', () => {
    expect(routes.map((r) => r.path)).toEqual(['/', ...apps.map((a) => `/${a.id}/`), '/404', '/:pathMatch(.*)*'])
  })

  it('shows the 404 page at any unknown address, as GitHub Pages serves 404.html there', async () => {
    const page = await at('/no-such-page/')
    expect(page.find('h1').text()).toBe("This page doesn't exist")
    expect(page.find('footer .foot-app').exists()).toBe(false)
  })

  it.each(apps.map((a) => [a.id, a] as const))('/%s/ shows that app, with its documents in the footer', async (id, app) => {
    const page = await at(`/${id}/`)
    expect(page.find('h1').element.innerHTML).toBe(app.content.hero.nameHtml)
    const column = page.find('footer .foot-app')
    expect(column.find('h2').text()).toBe(app.name)
    expect(column.findAll('a').map((a) => [a.text(), a.attributes('href')])).toEqual(
      legalLinks(app).map((l) => [l.title, l.href]),
    )
  })

  it('the home page has no single-app column', async () => {
    expect((await at('/')).find('footer .foot-app').exists()).toBe(false)
  })

  // The menu link a screen reader hears as "current page", and the one under
  // the pill: Home on the home page, Apps on an app page, none on the 404 page.
  const currentLinks = (page: Awaited<ReturnType<typeof at>>) =>
    page.findAll('header [aria-current="page"]').map((a) => a.attributes('href'))

  it.each([
    ['/', ['/']],
    ['/index.html', ['/']],
    [`/${apps[0].id}/`, ['/#apps']],
    [`/${apps[0].id}/index.html`, ['/#apps']],
    ['/404', []],
    ['/no-such-page/', []],
    [`/${apps[0].id}/no-such-page`, []],
  ])('%s marks %j as the current menu link', async (path, hrefs) => {
    expect(currentLinks(await at(path))).toEqual(hrefs)
  })

  // GitHub Pages serves these files at their explicit names too; the spec keeps
  // /index.html working (Codex review 1, point 1).
  it('shows the home page at /index.html', async () => {
    expect((await at('/index.html')).find('h1').text()).toBe((await at('/')).find('h1').text())
  })

  it.each(apps.map((a) => [a.id, a] as const))('shows /%s/index.html as that app', async (id, app) => {
    const page = await at(`/${id}/index.html`)
    expect(page.find('h1').element.innerHTML).toBe(app.content.hero.nameHtml)
    expect(page.find('footer .foot-app h2').text()).toBe(app.name)
  })

  // A missing address under an app is the plain 404 page, like the built
  // 404.html GitHub Pages serves there (Codex review 1, point 8).
  it('shows a missing address under an app as the plain 404 page', async () => {
    const page = await at(`/${apps[0].id}/no-such-page`)
    expect(page.find('h1').text()).toBe("This page doesn't exist")
    expect(page.find('footer .foot-app').exists()).toBe(false)
  })
})

describe('legalLinks', () => {
  it("gives master's three documents for each app", () => {
    expect(legalLinks(apps[0])).toEqual([
      { title: 'Privacy policy', href: 'https://sumant4ssm.github.io/applock-ultra-legal/privacy-policy.html' },
      { title: 'Terms of service', href: 'https://sumant4ssm.github.io/applock-ultra-legal/terms.html' },
      { title: 'Support', href: 'https://sumant4ssm.github.io/applock-ultra-legal/support.html' },
    ])
  })

  it("gives Sheetfox only its privacy policy, on this site", () => {
    expect(legalLinks(appById('sheetfox')!)).toEqual([{ title: 'Privacy policy', href: '/sheetfox/privacy-policy' }])
  })
})
