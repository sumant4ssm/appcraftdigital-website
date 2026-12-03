// The 404 page keeps the old site's portfolio redirect, character for character.
import { parse } from 'node-html-parser'
import { describe, expect, it } from 'vitest'
import { PORTFOLIO_REDIRECT } from '../../src/data/notFound'
import { oldSiteFile } from '../../scripts/old-site.mjs'

describe('404 redirect', () => {
  it("is the old site's, character for character", () => {
    // 404.json keeps the old site's <main>; the redirect sat in its <head>.
    const oldPage = parse(oldSiteFile('404.html').toString('utf8'))
    const redirect = oldPage.querySelectorAll('head script').find((s) => s.text.includes('/my-professional-portfolio/'))
    expect(PORTFOLIO_REDIRECT).toBe(redirect!.text)
  })
})
