// The 404 page: master's words and links, apps from the list, and master's
// script that sends old portfolio addresses on to the portfolio.
import { createHead as createServerHead, renderSSRHead } from '@unhead/vue/server'
import { execFileSync } from 'node:child_process'
import { parse } from 'node-html-parser'
import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import notFoundContent from '../src/content/404.json'
import { apps } from '../src/data/apps'
import { notFound, PORTFOLIO_REDIRECT } from '../src/data/notFound'
import NotFoundPage from '../src/pages/NotFoundPage.vue'
import { mountPage } from './helpers'

const master = parse(notFoundContent.html)

describe('404 words', () => {
  it("are master's", () => {
    expect(notFound.heading).toBe(master.querySelector('h1')!.text)
    expect(notFound.text).toBe(master.querySelector('h1 + p')!.text)
    expect(notFound.buttons.map((b) => [b.label, b.href])).toEqual(
      master.querySelectorAll('.cta a').map((a) => [a.text, a.getAttribute('href')]),
    )
  })
})

describe('NotFoundPage', () => {
  const page = mountPage(NotFoundPage)

  it('shows the heading, the text and both buttons', () => {
    expect(page.find('h1').text()).toBe(notFound.heading)
    expect(page.text()).toContain(notFound.text)
    for (const b of notFound.buttons) expect(page.find(`a[href="${b.href}"]`).text()).toBe(b.label)
  })

  it('lists every app with its line and icon', () => {
    const links = page.findAll('.related a')
    expect(links.map((a) => a.attributes('href'))).toEqual(apps.map((a) => `/${a.id}/`))
    apps.forEach((app, i) => {
      expect(links[i].text()).toContain(app.name)
      expect(links[i].text()).toContain(app.related)
      expect(links[i].find('img').attributes('src')).toBe(app.icon)
    })
  })

  it("puts master's portfolio redirect in the head, unchanged, before anything loads", async () => {
    const app = createSSRApp(NotFoundPage)
    const head = createServerHead()
    app.use(head)
    await renderToString(app)
    const { headTags } = await renderSSRHead(head)
    const redirectAt = headTags.indexOf(`<script>${PORTFOLIO_REDIRECT}</script>`)
    expect(redirectAt).toBeGreaterThan(-1)
    // Before anything that loads a file, so an old portfolio address moves on at once.
    for (const loader of ['<link', '<script src', '<script type="module"']) {
      if (headTags.includes(loader)) expect(redirectAt).toBeLessThan(headTags.indexOf(loader))
    }
    expect(headTags).toContain('<title>Page not found — AppCraft Digital</title>')
    expect(headTags).toContain('<meta name="robots" content="noindex, follow">')
  })

  it("has master's redirect, character for character", () => {
    // 404.json keeps master's <main>; the redirect sat in master's <head>.
    const masterPage = parse(execFileSync('git', ['show', 'master:404.html'], { encoding: 'utf8' }))
    const redirect = masterPage.querySelectorAll('head script').find((s) => s.text.includes('/my-professional-portfolio/'))
    expect(PORTFOLIO_REDIRECT).toBe(redirect!.text)
  })
})
