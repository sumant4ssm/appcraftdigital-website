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
  it('has the home page and one page per app, in list order', () => {
    expect(routes.map((r) => r.path)).toEqual(['/', ...apps.map((a) => `/${a.id}/`)])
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
