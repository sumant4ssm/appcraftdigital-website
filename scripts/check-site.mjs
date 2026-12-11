// Site check: compares the built site with the old site (scripts/old-site.mjs),
// the last commit of the hand-written pages.
//   npm run build && npm run check                  reads dist/
//   node scripts/check-site.mjs --privacy             only the no-outside-calls check
//   node scripts/check-site.mjs --site https://appcraftdigital.co.in
//                                                    fetches the live site instead
// Prints one line per failure and exits 1 if there is any. Each group below is
// one kind of promise the new site keeps.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parse } from 'node-html-parser'
import { OLD_APP_IDS, oldSiteFile, oldSitePaths } from './old-site.mjs'

const DIST = 'dist'
const siteArg = process.argv.indexOf('--site')
const SITE = siteArg >= 0 ? process.argv[siteArg + 1]?.replace(/\/+$/, '') : null
if (siteArg >= 0 && !SITE) {
  console.log('usage: node scripts/check-site.mjs [--site https://appcraftdigital.co.in]')
  process.exit(2)
}

// ---- where the files come from -------------------------------------------

/** A built file's bytes (dist/<path>, or <site>/<path>), or null if missing. */
async function built(path) {
  if (SITE) {
    const res = await fetch(`${SITE}/${path}`, { redirect: 'follow' })
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null
  }
  const file = join(DIST, path)
  return existsSync(file) && statSync(file).isFile() ? readFileSync(file) : null
}

async function builtText(path) {
  return (await built(path))?.toString('utf8') ?? null
}

// The pages the site writes, with the old site's file each one replaces.
const PAGES = [
  { file: 'index.html', old: 'index.html' },
  ...OLD_APP_IDS.map((id) => ({ file: `${id}/index.html`, old: `${id}/index.html`, app: id })),
  { file: '404.html', old: '404.html' },
]

const SITE_HOST = 'appcraftdigital.co.in'

// ---- copied: files served today that the new site serves unchanged --------

const COPIED_PREFIXES = [
  'applock-ultra-legal/',
  'encrypted-gallery-legal/',
  'internet-velocity-legal/',
  'my-professional-portfolio/',
  'sheetfox/',
  'assets/og/',
  'assets/icons/',
  'assets/brand/',
]
const COPIED_FILES = ['CNAME', 'app-ads.txt', 'robots.txt', 'google94f6fcb52610b6b2.html', 'assets/brand-icon.png']

// GitHub Pages reads CNAME as a setting and never serves it (404 online), so
// only the built folder can show it.
const NOT_SERVED = new Set(['CNAME'])

function copiedPaths() {
  return oldSitePaths().filter(
    (p) =>
      (COPIED_FILES.includes(p) || COPIED_PREFIXES.some((prefix) => p.startsWith(prefix))) &&
      !(SITE && NOT_SERVED.has(p)),
  )
}

async function checkCopied() {
  const failures = []
  for (const path of copiedPaths()) {
    const bytes = await built(path)
    if (!bytes) failures.push(`copied: ${path} is missing`)
    else if (!bytes.equals(oldSiteFile(path))) failures.push(`copied: ${path} differs from the old site`)
  }
  return failures
}

// ---- pages: every page is there --------------------------------------------

async function checkPages() {
  const failures = []
  for (const page of PAGES) if (!(await built(page.file))) failures.push(`pages: ${page.file} is missing`)
  return failures
}

// ---- head: the tags search engines and link previews read ------------------

function headOf(doc) {
  const meta = (attr, key) => doc.querySelector(`head meta[${attr}="${key}"]`)?.getAttribute('content')
  // Each share tag (og:*, twitter:*) on its own, so one can change on purpose
  // while the others are still compared; "share tags" catches added or removed ones.
  const social = doc
    .querySelectorAll('head meta')
    .map((m) => [m.getAttribute('property') ?? m.getAttribute('name') ?? '', m.getAttribute('content')])
    .filter(([key]) => key.startsWith('og:') || key.startsWith('twitter:'))
  return {
    title: doc.querySelector('head title')?.text,
    description: meta('name', 'description'),
    canonical: doc.querySelector('head link[rel="canonical"]')?.getAttribute('href'),
    robots: meta('name', 'robots'),
    'share tags': JSON.stringify(social.map(([key]) => key).sort()),
    ...Object.fromEntries(social.map(([key, content]) => [key, content])),
    jsonLd: JSON.stringify(
      doc
        .querySelectorAll('script[type="application/ld+json"]')
        .map((s) => JSON.stringify(JSON.parse(s.innerHTML)))
        .sort(),
    ),
  }
}

// Head values changed on purpose since the old site, each with its reason; the
// rest is compared exactly.
const CHANGED_HEAD = {
  // Sheetfox added as the fourth app (2026-12-11): the home page's description
  // and share texts name the apps.
  'index.html': ['description', 'og:description', 'twitter:description'],
}

async function checkHead() {
  const failures = []
  for (const page of PAGES) {
    const html = await builtText(page.file)
    if (!html) continue // reported by "pages"
    const want = headOf(parse(oldSiteFile(page.old).toString('utf8')))
    const got = headOf(parse(html))
    for (const key of Object.keys(want)) {
      if (CHANGED_HEAD[page.file]?.includes(key)) continue
      if (want[key] !== got[key]) failures.push(`head: ${page.file} ${key} is ${got[key]}, the old site has ${want[key]}`)
    }
  }
  return failures
}

// ---- ids: old links to #something still land ------------------------------

// Ids that belonged only to today's extras the new site drops (spec 7: the
// dark-mode switch, the side ruler, smooth scrolling, the progress line).
// None of them carried an id on the old site's pages, so the list is empty.
const DROPPED_IDS = new Set([])

async function checkIds() {
  const failures = []
  for (const page of PAGES) {
    const html = await builtText(page.file)
    if (!html) continue
    const have = new Set(parse(html).querySelectorAll('[id]').map((el) => el.getAttribute('id')))
    const want = parse(oldSiteFile(page.old).toString('utf8'))
      .querySelectorAll('[id]')
      .map((el) => el.getAttribute('id'))
    for (const id of want) if (!DROPPED_IDS.has(id) && !have.has(id)) failures.push(`ids: ${page.file} has no #${id}`)
  }
  return failures
}

// ---- text: the old site's words are in the built HTML, with no script run

const squash = (s) => s.replace(/\s+/g, ' ').trim()

/** Every piece of text inside an element, whitespace collapsed, empty ones dropped. */
function textPieces(el) {
  const out = []
  const walk = (node) => {
    if (node.nodeType === 3) {
      const t = squash(node.text)
      if (t) out.push(t)
    } else if (node.nodeType === 1 && !['SCRIPT', 'STYLE'].includes(node.tagName) && !node.classList.contains('bar')) {
      node.childNodes.forEach(walk)
    }
  }
  walk(el)
  return out
}
// (.bar: the old app pages' numbered labels, "01 / Features" and its note, left
// out on purpose in the 2026-12-11 design pass. Labels, not content.)

// Parts of each page whose words stay as the old site has them. (The home page's
// words are board C's, so it is not compared.)
const APP_REGIONS = ['.crumbs', '.app-hero', '#features', '#privacy', '#faq']

// Old lines reworded on purpose, by page and how the old line starts; every
// other word is still compared. Owner-approved 2026-12-11 ("Approve as
// written"): the privacy sections brought in line with the published policies.
const REWORDED = {
  'encrypted-gallery/index.html': [
    'We run no analytics or crash reporting of our own.', // 0.2.4 added Analytics and Crashlytics
    'Camera for the private camera and intruder selfies,', // internet use now includes Play Integrity
  ],
  'applock-ultra/index.html': ['The free version shows ads, including on the lock screen,'], // precise location with permission
}

async function checkText() {
  const failures = []
  for (const page of PAGES.filter((p) => p.app || p.file === '404.html')) {
    const html = await builtText(page.file)
    if (!html) continue
    const doc = parse(html)
    const old = parse(oldSiteFile(page.old).toString('utf8'))
    for (const selector of page.app ? APP_REGIONS : ['main']) {
      const region = doc.querySelector(selector)
      if (!region) {
        failures.push(`text: ${page.file} has no ${selector}`)
        continue
      }
      const have = squash(region.text)
      for (const piece of textPieces(old.querySelector(selector))) {
        if (REWORDED[page.file]?.some((start) => piece.startsWith(start))) continue
        if (!have.includes(piece)) failures.push(`text: ${page.file} ${selector} lacks "${piece.slice(0, 80)}"`)
      }
    }
  }
  return failures
}

// ---- 404: the old site's portfolio redirect, unchanged ---------------------

async function checkNotFound() {
  const html = await builtText('404.html')
  if (!html) return []
  const redirect = parse(oldSiteFile('404.html').toString('utf8'))
    .querySelectorAll('head script')
    .find((s) => s.text.includes('/my-professional-portfolio/'))
  return html.includes(`<script>${redirect.text}</script>`) ? [] : ["404: 404.html lacks the old site's /my-professional-portfolio/ redirect"]
}

// ---- sitemap: the old addresses, in the same order -----------------------

const locs = (xml) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])

async function checkSitemap() {
  const xml = await builtText('sitemap.xml')
  if (!xml) return ['sitemap: sitemap.xml is missing']
  const want = locs(oldSiteFile('sitemap.xml').toString('utf8'))
  const got = locs(xml)
  // Every old address, in the old order; addresses of apps added since may follow.
  const kept = got.filter((loc) => want.includes(loc))
  return JSON.stringify(kept) === JSON.stringify(want) ? [] : [`sitemap: <loc>s are ${got.join(' ')}, the old site has ${want.join(' ')}`]
}

// ---- no outside calls: pages load nothing from other servers ---------------

const ALLOWED_HOSTS = new Set([SITE_HOST, 'play.google.com', 'sumant4ssm.github.io'])

/** True for a file the browser loads by itself: this site only (or inline data). */
function ownAddress(value) {
  if (value.startsWith('#') || value.startsWith('data:')) return true
  if (!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(value)) return true // a path on this site
  try {
    const url = new URL(value, `https://${SITE_HOST}/`)
    return url.protocol === 'https:' && url.hostname === SITE_HOST
  } catch {
    return false
  }
}

/** True for a link a visitor follows: this site or an allowed one. */
function allowedAddress(value) {
  if (value.startsWith('#') || value.startsWith('mailto:')) return true
  if (!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(value)) return true // a path on this site
  try {
    const url = new URL(value, `https://${SITE_HOST}/`)
    return url.protocol === 'https:' && ALLOWED_HOSTS.has(url.hostname)
  } catch {
    return false
  }
}

/** The site's own pages: locally every .html in dist/ that wasn't copied. */
function ownPages() {
  if (SITE) return [...new Set([...PAGES.map((p) => p.file), ...currentAppIds().map((id) => `${id}/index.html`)])]
  const copied = new Set(copiedPaths())
  const out = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (name.endsWith('.html')) out.push(relative(DIST, path).replaceAll('\\', '/'))
    }
  }
  walk(DIST)
  return out.filter((p) => !copied.has(p))
}

/** The CSS and JS files: locally all of dist/assets; live, the ones the pages name and import. */
async function ownAssets(pages) {
  if (!SITE) {
    return readdirSync(join(DIST, 'assets'))
      .filter((n) => /\.(css|js)$/.test(n))
      .map((n) => `assets/${n}`)
  }
  const found = new Set()
  const queue = []
  for (const page of pages) {
    const html = (await builtText(page)) ?? ''
    for (const m of html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)) queue.push(m[1])
  }
  while (queue.length) {
    const path = queue.pop()
    if (found.has(path)) continue
    found.add(path)
    const code = (await builtText(path)) ?? ''
    for (const m of code.matchAll(/["'`]\.\/([\w.-]+\.(?:css|js))["'`]/g)) queue.push(`assets/${m[1]}`)
  }
  return [...found]
}

async function checkOutsideCalls() {
  const failures = []
  const pages = ownPages()
  for (const page of pages) {
    const html = (await builtText(page)) ?? ''
    // Links (<a href>) may lead to Google Play or the policies; anything the
    // browser loads by itself (src, a <link>'s href) must come from this site.
    // Read with the HTML parser: a pattern stops at a ">" inside quotes. It keeps
    // <noscript> and <pre> as plain text unless told otherwise, and a browser
    // loads what's inside them, so only scripts and styles stay unparsed.
    for (const el of parse(html, { blockTextElements: { script: true, style: true } }).querySelectorAll('[src], [href]')) {
      const link = el.tagName === 'A'
      for (const value of [el.getAttribute('src'), el.getAttribute('href')]) {
        if (value == null) continue
        if (!(link ? allowedAddress(value) : ownAddress(value))) {
          failures.push(`no outside calls: ${page} ${link ? 'links to' : 'loads'} ${value}`)
        }
      }
    }
  }
  // What the CSS and JS load (url(), import()) must come from this site too.
  for (const asset of await ownAssets(pages)) {
    const code = (await builtText(asset)) ?? ''
    const calls = [
      ...code.matchAll(/url\(\s*['"]?((?:https?:)?\/\/[^'")\s]+)/g),
      ...code.matchAll(/import\s*\(?\s*['"]((?:https?:)?\/\/[^'"]+)/g),
    ]
    for (const m of calls) if (!ownAddress(m[1])) failures.push(`no outside calls: ${asset} loads ${m[1]}`)
  }
  return failures
}

// ---- apps: every app in today's list has its page, in the sitemap ------------

/** Today's app ids, read from the list's source (this script runs without a TypeScript build). */
function currentAppIds() {
  return [...readFileSync('src/data/apps.ts', 'utf8').matchAll(/^ {4}id: '([a-z0-9-]+)',$/gm)].map((m) => m[1])
}

async function checkApps() {
  const ids = currentAppIds()
  if (ids.length === 0) return ['apps: no app ids found in src/data/apps.ts']
  const listed = locs((await builtText('sitemap.xml')) ?? '')
  const failures = []
  for (const id of ids) {
    if (!(await built(`${id}/index.html`))) failures.push(`apps: ${id}/index.html is missing`)
    if (!listed.includes(`https://${SITE_HOST}/${id}/`)) failures.push(`apps: the sitemap lacks https://${SITE_HOST}/${id}/`)
  }
  return failures
}

// ---- run --------------------------------------------------------------------

const GROUPS = [
  ['copied', checkCopied],
  ['pages', checkPages],
  ['head', checkHead],
  ['ids', checkIds],
  ['text', checkText],
  ['404', checkNotFound],
  ['sitemap', checkSitemap],
  ['apps', checkApps],
  ['no outside calls', checkOutsideCalls],
]

// --privacy: only the no-outside-calls check. It holds after going live too, so
// the workflow runs it after every build; the old-site groups don't.
const PRIVACY_ONLY = process.argv.includes('--privacy')

if (SITE) console.log(`checking ${SITE}\n`)
let failed = 0
for (const [name, check] of PRIVACY_ONLY ? GROUPS.filter(([n]) => n === 'no outside calls') : GROUPS) {
  const failures = await check()
  for (const line of failures) console.log(`FAIL ${line}`)
  if (failures.length === 0) console.log(`ok   ${name}`)
  failed += failures.length
}
if (failed > 0) {
  console.log(`\n${failed} failure(s)`)
  process.exit(1)
}
console.log('\nall checks passed')
