// The site before the move to Vue is read from its own commit, never through
// the name `master`: once the new site is live, `master` holds the Vue source
// and no longer has the old pages, and every comparison would fail and stop
// each deployment.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { OLD_APP_IDS, OLD_SITE, oldSiteFile, oldSitePaths } from '../../scripts/old-site.mjs'

function filesIn(dir: string, ending: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith(ending))
    .map((name) => join(dir, name))
}

describe('the old site', () => {
  it('is named by a commit id, not a branch', () => {
    expect(OLD_SITE).toMatch(/^[0-9a-f]{40}$/)
  })

  it('has the pages the new site replaces', () => {
    const paths = oldSitePaths()
    for (const page of ['index.html', '404.html', 'sitemap.xml', ...OLD_APP_IDS.map((id) => `${id}/index.html`)]) {
      expect(paths).toContain(page)
    }
    expect(oldSiteFile('404.html').toString('utf8')).toContain('/my-professional-portfolio/')
  })

  it('is never read through the name master', () => {
    // A git read of the branch: show master:<path>, or ls-tree of master.
    const readers = [...filesIn('tests', '.ts'), ...filesIn('scripts', '.mjs')].filter((file) =>
      /[`'"]master:|['"]master['"]/.test(readFileSync(file, 'utf8')),
    )
    expect(readers).toEqual([])
  })

  it('is read only by the migration checks, which `npm test` leaves out', () => {
    // After going live, words changed on purpose differ from the old site;
    // a test that compares with it must not stop publishing.
    const everyday = filesIn('tests', '.ts').filter((file) => !file.startsWith(join('tests', 'migration')))
    expect(everyday.filter((file) => readFileSync(file, 'utf8').includes('old-site.mjs'))).toEqual([])
    const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts
    // Quoted, so a Linux shell can't expand the glob into file names.
    expect(scripts.test).toContain('--exclude "tests/migration/**"')
    expect(scripts.check).toContain('vitest run tests/migration')
  })
})
