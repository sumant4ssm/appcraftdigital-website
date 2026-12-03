// The search and category rules of master's assets/site.js, on real content.
import { describe, expect, it } from 'vitest'
import content from '../src/content/applock-ultra.json'
import { filterFeatures } from '../src/features/filterFeatures'
import type { Feature } from '../src/data/types'

const items = content.features.items as Feature[]

describe('filterFeatures', () => {
  it('shows everything with no group and no words', () => {
    const { visible, groupsShown } = filterFeatures(items, { group: 'all', query: '' })
    expect(visible).toHaveLength(25)
    expect(groupsShown).toEqual(content.features.groups.map((g) => g.id))
  })

  it('trims and lower-cases the words, and matches the name', () => {
    expect(filterFeatures(items, { group: 'all', query: '  SELFIE ' }).visible.map((f) => f.id)).toEqual(['intruder-selfie'])
  })

  it('matches the one-line summary too', () => {
    const lockAny = items.find((f) => f.id === 'lock-any-app')!
    expect(filterFeatures(items, { group: 'all', query: 'including settings' }).visible).toContain(lockAny)
  })

  it('matches the tag labels, as master searched the whole title', () => {
    const premium = filterFeatures(items, { group: 'all', query: 'premium' }).visible
    expect(premium.map((f) => f.id)).toContain('intruder-selfie')
    expect(premium.length).toBe(items.filter((f) => f.tags.includes('Premium')).length)
  })

  it('lists headings only while all groups show, and only for groups with a match', () => {
    expect(filterFeatures(items, { group: 'intruders', query: '' }).groupsShown).toEqual([])
    expect(filterFeatures(items, { group: 'all', query: 'selfie' }).groupsShown).toEqual(['intruders'])
  })

  it('keeps one group, and the words within it', () => {
    const intruders = filterFeatures(items, { group: 'intruders', query: '' }).visible
    expect(intruders.length).toBeGreaterThan(0)
    expect(intruders.every((f) => f.group === 'intruders')).toBe(true)
    expect(filterFeatures(items, { group: 'locking', query: 'selfie' }).visible).toEqual([])
  })

  it('finds nothing for words in no feature', () => {
    expect(filterFeatures(items, { group: 'all', query: 'zzzz' }).visible).toEqual([])
    expect(filterFeatures(items, { group: 'all', query: 'zzzz' }).groupsShown).toEqual([])
  })
})
