// The page words come from the old site (scripts/old-site.mjs), word for word.
// A migration check: it covers the old site's three apps, and an app added
// later has no old page to compare with.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { parse, type HTMLElement } from 'node-html-parser'
import { describe, expect, it } from 'vitest'
import { apps } from '../../src/data/apps'
import homeHead from '../../src/content/home-head.json'
import { OLD_APP_IDS, oldSiteFile } from '../../scripts/old-site.mjs'

function oldPage(path: string): HTMLElement {
  return parse(oldSiteFile(path).toString('utf8'))
}

const oldApps = apps.filter((a) => OLD_APP_IDS.includes(a.id))

function jsonLd(doc: HTMLElement): unknown[] {
  return doc
    .querySelectorAll('script[type="application/ld+json"]')
    .map((s) => JSON.parse(s.innerHTML))
}

/** A feature tab's name: the <b> text without its tag labels. */
function tabName(tab: HTMLElement): string {
  const b = tab.querySelector('b')!.clone() as HTMLElement
  b.querySelectorAll('.tier').forEach((t) => t.remove())
  return b.text.trim()
}

const COUNTS: Record<string, { features: number; faq: number }> = {
  'applock-ultra': { features: 25, faq: 6 },
  'encrypted-gallery': { features: 37, faq: 7 },
  'internet-velocity': { features: 15, faq: 6 },
}

describe('apps list', () => {
  it("has the old site's three apps, in their order", () => {
    expect(oldApps.map((a) => a.id)).toEqual(OLD_APP_IDS)
  })
})

describe.each(oldApps.map((a) => [a.id, a] as const))('%s content', (id, app) => {
  const doc = oldPage(`${id}/index.html`)
  const tabs = doc.querySelectorAll('.feature-tab')
  const content = app.content

  it("has every feature name, in the old site's order", () => {
    expect(content.features.items.map((f) => f.name)).toEqual(tabs.map(tabName))
    expect(content.features.items).toHaveLength(COUNTS[id].features)
  })

  it('keeps every feature id', () => {
    expect(content.features.items.map((f) => f.id)).toEqual(tabs.map((t) => t.getAttribute('aria-controls')))
  })

  it('keeps each feature summary and tag labels', () => {
    expect(content.features.items.map((f) => f.summary)).toEqual(tabs.map((t) => t.querySelector('small')!.text.trim()))
    expect(content.features.items.map((f) => f.tags)).toEqual(
      tabs.map((t) => t.querySelectorAll('b .tier').map((s) => s.text.trim())),
    )
  })

  it('has every FAQ question', () => {
    const questions = doc.querySelectorAll('#faq summary').map((s) => s.text.trim())
    expect(content.faq.items).toHaveLength(COUNTS[id].faq)
    expect(content.faq.items.map((q) => q.q)).toEqual(questions)
  })

  it('keeps the structured data', () => {
    expect(content.head.jsonLd).toEqual(jsonLd(doc))
  })

  it('keeps the title and description', () => {
    expect(content.head.title).toBe(doc.querySelector('title')!.text)
    expect(content.head.description).toBe(doc.querySelector('meta[name="description"]')!.getAttribute('content'))
  })

  it('has its screenshots and Google Play link', () => {
    expect(app.screenshots).toHaveLength(2)
    for (const s of app.screenshots) expect(existsSync(join('public', s.src))).toBe(true)
    expect(app.playUrl).toBe(doc.querySelector('.app-hero a.btn-ink')!.getAttribute('href'))
  })
})

describe('card lines from the old site', () => {
  const notFound = oldPage('404.html')
  const home = oldPage('index.html')

  it.each(oldApps.map((a) => [a.id, a] as const))('%s keeps its related line and policy link', (id, app) => {
    expect(app.related).toBe(notFound.querySelector(`.related a[href="/${id}/"] small`)!.text.trim())
    expect(home.querySelector(`a[href="${app.policyUrl}"]`)).not.toBeNull()
  })
})

describe('home head', () => {
  it('keeps the home page structured data', () => {
    expect(homeHead.jsonLd).toEqual(jsonLd(oldPage('index.html')))
  })
})
