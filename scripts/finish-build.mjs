// Runs after vite-ssg has written the pages (vite.config.ts, onFinished):
// - 404/index.html becomes 404.html, the file GitHub Pages serves for any
//   address it doesn't have;
// - sitemap.xml is written from the apps list, in master's format.
import { rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const SITE = 'https://appcraftdigital.co.in'

/**
 * @param {{ outDir: string, apps: { id: string, sitemap: { priority: string, changefreq: string } }[], date?: Date }} options
 *   `date` is the build date written as each page's lastmod (UTC, YYYY-MM-DD).
 */
export async function finishBuild({ outDir, apps, date = new Date() }) {
  await rename(join(outDir, '404', 'index.html'), join(outDir, '404.html'))
  await rm(join(outDir, '404'), { recursive: true, force: true })

  const lastmod = date.toISOString().slice(0, 10)
  const url = (loc, changefreq, priority) =>
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n` +
    `    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    url(`${SITE}/`, 'weekly', '1.0') +
    apps.map((app) => url(`${SITE}/${app.id}/`, app.sitemap.changefreq, app.sitemap.priority)).join('') +
    '</urlset>\n'
  await writeFile(join(outDir, 'sitemap.xml'), xml)
}
