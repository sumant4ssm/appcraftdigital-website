// Each app page keeps master's words, sections and order, in look C.
import { parse } from 'node-html-parser'
import { describe, expect, it } from 'vitest'
import { apps } from '../src/data/apps'
import AppPage from '../src/pages/AppPage.vue'
import { mountPage } from './helpers'

const FEATURES: Record<string, number> = { 'applock-ultra': 25, 'encrypted-gallery': 37, 'internet-velocity': 15, sheetfox: 20 }
const textOf = (html: string) => parse(html).text.replace(/\s+/g, ' ').trim()
const squash = (s: string) => s.replace(/\s+/g, ' ')

describe.each(apps.map((a) => [a.id, a] as const))('%s page', (id, app) => {
  const page = mountPage(AppPage, { props: { id } })
  const text = squash(page.text())
  const { hero, features, privacy, faq } = app.content

  it("sets the app's accent and tint for the page", () => {
    const style = page.attributes('style') ?? ''
    expect(style).toContain(`--accent: ${app.accent}`)
    expect(style).toContain(`--tint: ${app.tint}`)
  })

  it('has one h1, written as master wrote the name', () => {
    const h1 = page.findAll('h1')
    expect(h1).toHaveLength(1)
    expect(h1[0].element.innerHTML).toBe(hero.nameHtml)
  })

  it('has the hero words, the Play link and the features link', () => {
    expect(text).toContain(hero.status)
    expect(text).toContain(hero.tagline)
    const play = page.find(`a[href="${app.playUrl}"]`)
    expect(play.text()).toBe('Get it on Google Play')
    expect(play.attributes('target')).toBe('_blank')
    expect(play.attributes('rel')).toBe('noopener')
    expect(page.find('a[href="#features"]').text()).toBe(`Explore all ${FEATURES[id]} features`)
    expect(page.find(`img[src="${app.icon}"]`).attributes('alt')).toBe(`${app.name} icon`)
  })

  it('shows every fact', () => {
    for (const fact of hero.facts) {
      expect(text).toContain(fact.term)
      expect(text).toContain(fact.value)
    }
  })

  it("shows the app's two screenshots", () => {
    for (const shot of app.screenshots) expect(page.find(`img[src="${shot.src}"]`).attributes('alt')).toBe(shot.alt)
  })

  it('keeps the sections, their ids and headings, in order, without the numbered bars', () => {
    const ids = page.findAll('main section[id]').map((s) => s.attributes('id'))
    expect(ids).toEqual(['features', 'privacy', 'faq'])
    expect(page.findAll('h2').map((h) => h.text())).toEqual([
      features.heading,
      privacy.heading,
      faq.heading,
      'More from AppCraft Digital',
    ])
    // Design pass 2026-12-11 (owner approved mock v2): the "01 / Features" bars go.
    for (const bar of ['01 /', '02 /', '03 /', '04 /', 'Ads · Analytics · Permissions', 'Answers before you install'])
      expect(text).not.toContain(bar)
    expect(page.find('.section-bar').exists()).toBe(false)
    expect(text).toContain(textOf(features.introHtml))
    expect(text).toContain(textOf(privacy.introHtml))
  })

  it('has the feature list', () => {
    expect(page.findAll('#features .feature-tab')).toHaveLength(FEATURES[id])
    expect(page.find('#features input[type="search"]').attributes('aria-label')).toBe(`Search ${app.name} features`)
  })

  it('shows every privacy row', () => {
    const rows = page.findAll('#privacy dl > div')
    expect(rows.map((r) => r.find('dt').text())).toEqual(privacy.rows.map((r) => r.term))
    expect(rows.map((r) => squash(r.find('dd').text()))).toEqual(privacy.rows.map((r) => textOf(r.html)))
  })

  it('shows every question as a <details> row', () => {
    const items = page.findAll('#faq details')
    expect(items.map((d) => d.find('summary').text())).toEqual(faq.items.map((q) => q.q))
    items.forEach((d, i) => expect(squash(d.text())).toContain(textOf(faq.items[i].aHtml)))
  })

  it('has breadcrumbs: Home, Apps, then this app', () => {
    const crumbs = page.find('nav[aria-label="Breadcrumb"]')
    expect(crumbs.findAll('a').map((a) => [a.text(), a.attributes('href')])).toEqual([
      ['Home', '/'],
      ['Apps', '/#apps'],
    ])
    const current = crumbs.find('[aria-current="page"]')
    expect(current.text()).toBe(app.name)
  })

  it('lists every other app under "More from AppCraft Digital", and not this one', () => {
    const more = page.find('section.more-apps')
    const others = apps.filter((a) => a.id !== id)
    expect(more.findAll('a').map((a) => a.attributes('href'))).toEqual(others.map((a) => `/${a.id}/`))
    for (const other of others) {
      const link = more.find(`a[href="/${other.id}/"]`)
      expect(link.text()).toContain(other.name)
      expect(link.text()).toContain(other.related)
      expect(link.find('img').attributes('src')).toBe(other.icon)
    }
  })
})
