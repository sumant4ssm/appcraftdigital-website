// One-off: reads today's pages from `master` and writes their words to
// src/content/*.json, in the shapes of src/data/types.ts. Text and inner HTML
// are copied as master has them, trimmed of surrounding whitespace only.
// Run: node scripts/extract-content.mjs
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { parse } from 'node-html-parser'

const OUT = 'src/content'
const APP_IDS = ['applock-ultra', 'encrypted-gallery', 'internet-velocity']
// Tags the new site writes itself; everything else in <head> is kept.
const SKIPPED_META = new Set(['charset', 'viewport', 'description', 'robots', 'theme-color'])

function master(path) {
  return parse(execFileSync('git', ['show', `master:${path}`], { encoding: 'utf8' }))
}

function one(root, selector) {
  const node = root.querySelector(selector)
  if (!node) throw new Error(`missing ${selector}`)
  return node
}

const text = (node) => node.text.trim()
const html = (node) => node.innerHTML.trim()

function head(doc) {
  const meta = []
  for (const m of doc.querySelectorAll('head meta')) {
    const key = m.getAttribute('name') ?? m.getAttribute('property') ?? (m.hasAttribute('charset') ? 'charset' : '')
    if (SKIPPED_META.has(key)) continue
    const entry = m.getAttribute('name') ? { name: m.getAttribute('name') } : { property: m.getAttribute('property') }
    meta.push({ ...entry, content: m.getAttribute('content') })
  }
  const robots = doc.querySelector('meta[name="robots"]')?.getAttribute('content')
  return {
    title: text(one(doc, 'title')),
    description: one(doc, 'meta[name="description"]').getAttribute('content'),
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
    ...(robots ? { robots } : {}),
    meta,
    jsonLd: doc
      .querySelectorAll('script[type="application/ld+json"]')
      .map((s) => JSON.parse(s.innerHTML)),
  }
}

function feature(doc, tab) {
  const id = tab.getAttribute('aria-controls')
  const b = one(tab, 'b')
  const tags = b.querySelectorAll('.tier').map(text)
  const name = b.clone()
  name.querySelectorAll('.tier').forEach((t) => t.remove())
  const panel = one(doc, `#${id}`).clone()
  panel.querySelectorAll('.panel-group, h3').forEach((n) => n.remove())
  return {
    id,
    group: tab.getAttribute('data-group'),
    name: text(name),
    summary: text(one(tab, 'small')),
    tags,
    detailsHtml: html(panel),
  }
}

function appContent(id) {
  const doc = master(`${id}/index.html`)
  const hero = one(doc, '.app-hero')
  const features = one(doc, '#features')
  const privacy = one(doc, '#privacy')
  const faq = one(doc, '#faq')
  return {
    head: head(doc),
    hero: {
      status: text(one(hero, '.status')),
      nameHtml: html(one(hero, 'h1')),
      tagline: text(one(hero, '.tagline')),
      facts: hero.querySelectorAll('dl.facts > div').map((d) => ({
        term: text(one(d, 'dt')),
        value: text(one(d, 'dd')),
      })),
    },
    features: {
      heading: text(one(features, 'h2')),
      introHtml: html(one(features, '.section-head p')),
      groups: features.querySelectorAll('.group-label').map((g) => ({
        id: g.getAttribute('data-group'),
        name: text(g),
      })),
      items: features.querySelectorAll('.feature-tab').map((tab) => feature(doc, tab)),
    },
    privacy: {
      heading: text(one(privacy, 'h2')),
      introHtml: html(one(privacy, '.section-head p')),
      rows: privacy.querySelectorAll('dl > div').map((d) => ({
        term: text(one(d, 'dt')),
        html: html(one(d, 'dd')),
      })),
    },
    faq: {
      heading: text(one(faq, 'h2')),
      items: faq.querySelectorAll('details').map((d) => {
        const answer = d.clone()
        answer.querySelector('summary').remove()
        return { q: text(one(d, 'summary')), aHtml: html(answer) }
      }),
    },
  }
}

function write(name, data) {
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(data, null, 2) + '\n')
}

mkdirSync(OUT, { recursive: true })
for (const id of APP_IDS) {
  const content = appContent(id)
  write(id, content)
  console.log(
    `${id}: ${content.features.groups.length} groups, ${content.features.items.length} features, ` +
      `${content.privacy.rows.length} privacy rows, ${content.faq.items.length} questions, ` +
      `${content.hero.facts.length} facts, ${content.head.meta.length} meta, ${content.head.jsonLd.length} JSON-LD`,
  )
}
const home = master('index.html')
write('home-head', head(home))
const notFound = master('404.html')
write('404', { head: head(notFound), html: html(one(notFound, 'main')) })
console.log('home-head, 404: written')
