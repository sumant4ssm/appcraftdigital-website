// The feature list on app pages works as master's did: filters, search,
// one open feature on wide screens, an accordion on phones, deep links and
// arrow keys. Run on AppLock Ultra's real content.
import { flushPromises, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { parse } from 'node-html-parser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import FeatureExplorer from '../src/components/app/FeatureExplorer.vue'
import content from '../src/content/applock-ultra.json'
import type { Feature, FeatureGroup } from '../src/data/types'
import { stubMedia } from './helpers'

const props = {
  groups: content.features.groups as FeatureGroup[],
  items: content.features.items as Feature[],
  appName: 'AppLock Ultra',
}
const WIDE = '(min-width: 900px)'
const first = props.items[0]
const second = props.items[1]
const last = props.items[props.items.length - 1]

let wrapper: VueWrapper | undefined

async function mountExplorer(): Promise<VueWrapper> {
  wrapper = mount(FeatureExplorer, { props, attachTo: document.body })
  await flushPromises()
  return wrapper
}

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
})

const tab = (w: VueWrapper, id: string) => w.find(`[id="tab-${id}"]`)
const panel = (w: VueWrapper, id: string) => w.find(`[id="${id}"]`)
const isShown = (el: DOMWrapper<Element>) => el.attributes('hidden') === undefined
const shownTabs = (w: VueWrapper) => w.findAll('.feature-tab').filter(isShown)
const openIds = (w: VueWrapper) =>
  w.findAll('.feature-tab').filter((t) => t.attributes('aria-expanded') === 'true').map((t) => t.attributes('aria-controls'))
const pressed = (w: VueWrapper) =>
  w.findAll('.filters button').filter((b) => b.attributes('aria-pressed') === 'true').map((b) => b.text())
const filter = (w: VueWrapper, name: string) => w.findAll('.filters button').find((b) => b.text().startsWith(`${name} `))!

describe('FeatureExplorer', () => {
  it('has "All", then each group with its count, and the search box', async () => {
    stubMedia([])
    const w = await mountExplorer()
    const counts = props.groups.map((g) => `${g.name} ${props.items.filter((f) => f.group === g.id).length}`)
    expect(w.findAll('.filters button').map((b) => b.text())).toEqual(['All 25', ...counts])
    expect(pressed(w)).toEqual(['All 25'])
    const input = w.find('input[type="search"]')
    expect(input.attributes('placeholder')).toBe('Search features')
    expect(input.attributes('aria-label')).toBe('Search AppLock Ultra features')
  })

  it('links each feature button to its panel, with tags as labels', async () => {
    stubMedia([])
    const w = await mountExplorer()
    for (const f of props.items) {
      expect(tab(w, f.id).element.tagName).toBe('BUTTON')
      expect(tab(w, f.id).attributes('aria-controls')).toBe(f.id)
      expect(panel(w, f.id).attributes('aria-labelledby')).toBe(`tab-${f.id}`)
    }
    expect(tab(w, 'intruder-selfie').findAll('.tier').map((t) => t.text())).toEqual(['Premium'])
  })

  it('shows the empty state with the words, and its button shows every feature again', async () => {
    stubMedia([])
    const w = await mountExplorer()
    await filter(w, 'Intruders').trigger('click')
    expect(pressed(w)[0]).toMatch(/^Intruders /)
    await w.find('input[type="search"]').setValue('zzzz')
    const empty = w.find('.explorer-empty')
    expect(isShown(empty)).toBe(true)
    expect(empty.find('q').text()).toBe('zzzz')
    expect(empty.text()).toBe('No features match zzzz. Try another word, or show all features.')
    expect(shownTabs(w)).toHaveLength(0)

    await empty.find('button').trigger('click')
    expect(shownTabs(w)).toHaveLength(25)
    expect(pressed(w)).toEqual(['All 25'])
    expect((w.find('input[type="search"]').element as HTMLInputElement).value).toBe('')
    expect(isShown(w.find('.explorer-empty'))).toBe(false)
  })

  it('hides group headings while one group is chosen', async () => {
    stubMedia([])
    const w = await mountExplorer()
    expect(w.findAll('.group-label').filter(isShown)).toHaveLength(props.groups.length)
    await filter(w, 'Intruders').trigger('click')
    expect(w.findAll('.group-label').filter(isShown)).toHaveLength(0)
    expect(shownTabs(w).every((t) => t.attributes('data-group') === 'intruders')).toBe(true)
  })

  it('opens the feature named in the address when the page loads', async () => {
    stubMedia([])
    history.replaceState(null, '', '/#intruder-selfie')
    const w = await mountExplorer()
    expect(tab(w, 'intruder-selfie').attributes('aria-expanded')).toBe('true')
    expect(panel(w, 'intruder-selfie').classes()).toContain('is-open')
  })

  it('opens the feature named by a later address change, clearing the search', async () => {
    stubMedia([])
    const w = await mountExplorer()
    await w.find('input[type="search"]').setValue('zzzz')
    history.replaceState(null, '', '/#intruder-selfie')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await nextTick()
    expect(openIds(w)).toEqual(['intruder-selfie'])
    expect(shownTabs(w)).toHaveLength(25)
    expect((w.find('input[type="search"]').element as HTMLInputElement).value).toBe('')
  })

  it('writes the opened feature into the address', async () => {
    stubMedia([])
    const w = await mountExplorer()
    await tab(w, second.id).trigger('click')
    expect(location.hash).toBe(`#${second.id}`)
  })

  it('keeps exactly one feature open on wide screens', async () => {
    stubMedia([WIDE])
    const w = await mountExplorer()
    expect(openIds(w)).toEqual([first.id])
    await tab(w, first.id).trigger('click')
    expect(openIds(w)).toEqual([first.id])
    await tab(w, second.id).trigger('click')
    expect(openIds(w)).toEqual([second.id])
    await filter(w, 'Intruders').trigger('click')
    expect(openIds(w)).toEqual([props.items.find((f) => f.group === 'intruders')!.id])
    await w.find('input[type="search"]').setValue('zzzz')
    expect(openIds(w)).toEqual([])
  })

  it('works as an accordion on narrow screens', async () => {
    stubMedia([])
    const w = await mountExplorer()
    expect(openIds(w)).toEqual([])
    await tab(w, second.id).trigger('click')
    expect(openIds(w)).toEqual([second.id])
    await tab(w, second.id).trigger('click')
    expect(openIds(w)).toEqual([])
    await tab(w, first.id).trigger('click')
    await tab(w, second.id).trigger('click')
    expect(openIds(w)).toEqual([second.id])
  })

  it('moves between visible features with the arrow keys, Home and End', async () => {
    stubMedia([WIDE])
    const w = await mountExplorer()
    const focused = () => document.activeElement?.id
    ;(tab(w, first.id).element as HTMLElement).focus()
    await tab(w, first.id).trigger('keydown', { key: 'ArrowDown' })
    expect(focused()).toBe(`tab-${second.id}`)
    expect(openIds(w)).toEqual([second.id])
    await tab(w, second.id).trigger('keydown', { key: 'End' })
    expect(focused()).toBe(`tab-${last.id}`)
    await tab(w, last.id).trigger('keydown', { key: 'Home' })
    expect(focused()).toBe(`tab-${first.id}`)
    await tab(w, first.id).trigger('keydown', { key: 'ArrowUp' })
    expect(focused()).toBe(`tab-${first.id}`)

    await filter(w, 'Intruders').trigger('click')
    const intruders = props.items.filter((f) => f.group === 'intruders')
    ;(tab(w, intruders[0].id).element as HTMLElement).focus()
    await tab(w, intruders[0].id).trigger('keydown', { key: 'End' })
    expect(focused()).toBe(`tab-${intruders[intruders.length - 1].id}`)
  })

  it('puts every feature name, summary and panel in the server-rendered HTML', async () => {
    const html = await renderToString(createSSRApp(FeatureExplorer, props))
    const doc = parse(html)
    for (const f of props.items) {
      expect(doc.querySelector(`[id="tab-${f.id}"] b`)!.text).toContain(f.name)
      expect(doc.querySelector(`[id="tab-${f.id}"] small`)!.text).toBe(f.summary)
      const panelText = doc.querySelector(`[id="${f.id}"]`)!.text.replace(/\s+/g, ' ')
      expect(panelText).toContain(f.name)
      expect(panelText).toContain(parse(f.detailsHtml).text.replace(/\s+/g, ' ').trim())
    }
  })
})
