// @vitest-environment node
// After the build: 404/index.html becomes 404.html (what GitHub Pages serves
// for unknown addresses), and sitemap.xml is written from the apps list in
// master's format.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { finishBuild } from '../scripts/finish-build.mjs'
import { apps } from '../src/data/apps'

let dir = ''
// maxRetries: on Windows a scanner briefly holding a file makes rmdir fail with ENOTEMPTY/EBUSY.
afterEach(() => rmSync(dir, { recursive: true, force: true, maxRetries: 5 }))

function fakeBuild(): string {
  dir = mkdtempSync(join(tmpdir(), 'finish-build-'))
  mkdirSync(join(dir, '404'))
  writeFileSync(join(dir, '404', 'index.html'), '<h1>not found</h1>')
  return dir
}

describe('finishBuild', () => {
  it('moves 404/index.html to 404.html and removes the 404 folder', async () => {
    const out = fakeBuild()
    await finishBuild({ outDir: out, apps, date: new Date('2026-12-03T10:00:00Z') })
    expect(readFileSync(join(out, '404.html'), 'utf8')).toBe('<h1>not found</h1>')
    expect(existsSync(join(out, '404'))).toBe(false)
  })

  it("writes the sitemap in master's format: home, then each app in list order", async () => {
    const out = fakeBuild()
    await finishBuild({ outDir: out, apps, date: new Date('2026-12-03T10:00:00Z') })
    const url = (loc: string, changefreq: string, priority: string) =>
      `  <url>\n    <loc>${loc}</loc>\n    <lastmod>2026-12-03</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`
    expect(readFileSync(join(out, 'sitemap.xml'), 'utf8')).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        url('https://appcraftdigital.co.in/', 'weekly', '1.0') +
        url('https://appcraftdigital.co.in/applock-ultra/', 'monthly', '0.9') +
        url('https://appcraftdigital.co.in/encrypted-gallery/', 'monthly', '0.8') +
        url('https://appcraftdigital.co.in/internet-velocity/', 'monthly', '0.8') +
        url('https://appcraftdigital.co.in/sheetfox/', 'monthly', '0.8') +
        '</urlset>\n',
    )
  })

  it('grows the sitemap with the apps list', async () => {
    const out = fakeBuild()
    const fourth = { ...apps[0], id: 'fourth-app', sitemap: { priority: '0.7', changefreq: 'yearly' } }
    await finishBuild({ outDir: out, apps: [...apps, fourth], date: new Date('2026-12-03T10:00:00Z') })
    const xml = readFileSync(join(out, 'sitemap.xml'), 'utf8')
    expect(xml).toContain('<loc>https://appcraftdigital.co.in/fourth-app/</loc>')
    expect(xml).toContain('<changefreq>yearly</changefreq>\n    <priority>0.7</priority>')
  })
})
