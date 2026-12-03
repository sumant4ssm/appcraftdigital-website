// Text colours must reach WCAG AA (4.5:1) on the backgrounds they sit on.
// Values are read from tokens.css and the apps list, so a later change is checked too.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { apps } from '../src/data/apps'

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const tokens = readFileSync('src/styles/tokens.css', 'utf8')
function token(name: string): string {
  const m = tokens.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})\\b`))
  if (!m) throw new Error(`${name} not found as a 6-digit hex colour in tokens.css`)
  return m[1].toLowerCase()
}

describe('text contrast', () => {
  const bg = token('--bg')
  const ink = token('--ink')
  const ink2 = token('--ink-2')

  it('ink and ink-2 on the page background', () => {
    expect(contrast(ink, bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(ink2, bg)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(apps.map((a) => [a.name, a] as const))('%s accent on its tint and on the background', (_, app) => {
    expect(contrast(app.accent, app.tint)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(app.accent, bg)).toBeGreaterThanOrEqual(4.5)
  })

  it('body text (ink-2) on every tint', () => {
    for (const tint of [...apps.map((a) => a.tint), token('--tint-principles')]) {
      expect(contrast(ink2, tint)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('white on the dark contact card', () => {
    expect(contrast('#ffffff', ink)).toBeGreaterThanOrEqual(4.5)
  })
})
