// Every app in the list gets a page at /<id>/, and on it the footer keeps
// master's column of that app's own documents.
import { createHead } from '@unhead/vue/client'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { apps } from '../src/data/apps'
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
    [`/${apps[0].id}/`, ['/#apps']],
    ['/404', []],
    ['/no-such-page/', []],
  ])('%s marks %j as the current menu link', async (path, hrefs) => {
    expect(currentLinks(await at(path))).toEqual(hrefs)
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
})
