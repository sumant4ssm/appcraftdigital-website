import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ChromaGrid from '../src/components/vue-bits/ChromaGrid.vue'
import Folder from '../src/components/vue-bits/Folder.vue'
import { apps } from '../src/data/apps'
import { heroShots } from '../src/data/home'
import type { AppEntry } from '../src/data/types'
import HomePage from '../src/pages/HomePage.vue'
import { mountPage, stubTouchScreen } from './helpers'

const fifth: AppEntry = {
  ...apps[0],
  id: 'fifth-app',
  name: 'Fifth App',
  playUrl: 'https://play.google.com/store/apps/details?id=example.fifth',
  policyUrl: 'https://sumant4ssm.github.io/fifth-app-legal/privacy-policy.html',
}

afterEach(() => vi.unstubAllGlobals())

describe('HomePage', () => {
  it('counts the four apps and has one headline', () => {
    const page = mountPage(HomePage)
    expect(page.text()).toContain('Four free Android apps')
    expect(page.text()).toContain('Four apps. One promise.')
    const h1 = page.findAll('h1')
    expect(h1).toHaveLength(1)
    expect(h1[0].text().trim()).toBe('Lock your apps.Encrypt your photos.Watch your data.Scan your documents.')
  })

  it('counts a fifth app by itself', () => {
    const page = mountPage(HomePage, { props: { list: [...apps, fifth] } })
    expect(page.text()).toContain('Five free Android apps')
    expect(page.text()).toContain('Five apps. One promise.')
    expect(page.findAll('#lineup .chroma-card')).toHaveLength(5)
  })

  // Four cards sit two by two; three or five keep rows of three.
  it.each([
    [3, 3],
    [4, 2],
    [5, 3],
  ])('lays %i app cards out in %i columns', (count, columns) => {
    const list = [...apps, fifth].slice(0, count)
    const page = mountPage(HomePage, { props: { list } })
    expect(page.findComponent(ChromaGrid).props('columns')).toBe(columns)
  })

  it.each(apps.map((a) => [a.id, a] as const))('the %s card links to Google Play and its page', (id, app) => {
    const page = mountPage(HomePage)
    const card = page.findAll('#lineup .chroma-card').find((c) => c.find(`a[href="/${id}/"]`).exists())!
    const play = card.find(`a[href="${app.playUrl}"]`)
    expect(play.attributes('target')).toBe('_blank')
    expect(play.attributes('rel')).toContain('noopener')
    expect(card.find(`a[href="/${id}/"]`).text()).toBe(`Explore ${app.content.features.items.length} features`)
  })

  it('has one folder and one plain policy link per app', () => {
    const page = mountPage(HomePage, { props: { list: [...apps, fifth] } })
    const section = page.find('#policies')
    expect(section.findAll('.folder-root')).toHaveLength(5)
    for (const app of [...apps, fifth]) expect(section.find(`a[href="${app.policyUrl}"]`).exists()).toBe(true)
  })

  it.each([
    [3, '3'],
    [4, '2'],
  ])('lays %i folders out in at most %s columns', (count, cols) => {
    const page = mountPage(HomePage, { props: { list: [...apps, fifth].slice(0, count) } })
    expect(page.find('#policies .folders').attributes('style')).toContain(`--cols: ${cols}`)
  })

  // Sheetfox has only its privacy policy; the other apps have three documents.
  it("puts each app's own documents in its folder", () => {
    const page = mountPage(HomePage)
    const papers = page.findAllComponents(Folder).map((f) => (f.props('items') as { title: string }[]).map((i) => i.title))
    expect(papers).toEqual(
      apps.map((a) => (a.id === 'sheetfox' ? ['Privacy policy'] : ['Privacy policy', 'Terms of service', 'Support'])),
    )
  })

  it("keeps master's section ids", () => {
    const page = mountPage(HomePage)
    for (const id of ['main', 'apps', 'approach', 'contact']) expect(page.find(`#${id}`).exists()).toBe(true)
    expect(page.find('#apps #lineup').exists()).toBe(true)
  })

  it('asks for app ideas by email, as today', () => {
    const page = mountPage(HomePage)
    const link = page.findAll('a').find((a) => a.text().includes('Suggest an app'))!
    expect(link.attributes('href')).toBe('mailto:appcraftdigital@gmail.com?subject=App%20idea')
  })

  it('shows the cards in colour and opens folders on tap on touch screens', async () => {
    stubTouchScreen()
    const page = mountPage(HomePage)
    await flushPromises()
    expect(page.findComponent(ChromaGrid).props('grayscale')).toBe(0)
    for (const folder of page.findAllComponents(Folder)) expect(folder.props('openOn')).toBe('click')
  })

  it('keeps cards grey and opens folders on hover with a pointer', async () => {
    const page = mountPage(HomePage)
    await flushPromises()
    expect(page.findComponent(ChromaGrid).props('grayscale')).toBe(1)
    for (const folder of page.findAllComponents(Folder)) expect(folder.props('openOn')).toBe('hover')
  })
})

describe('heroShots', () => {
  const names = (n: number) => heroShots(apps, n).map((s) => s.src.split('/').pop())

  it('puts one screenshot of each app first, the first app in the middle', () => {
    expect(names(3)).toEqual(['eg-gallery.webp', 'al-home.webp', 'iv-home.webp'])
  })

  it('fans five out from the middle', () => {
    expect(names(5)).toEqual(['sf-documents.webp', 'eg-gallery.webp', 'al-home.webp', 'iv-home.webp', 'al-lock.webp'])
  })

  it('never asks for more screenshots than there are', () => {
    const two = heroShots(apps.slice(0, 1), 5)
    expect(two.map((s) => s.src.split('/').pop())).toEqual(['al-lock.webp', 'al-home.webp'])
    expect(heroShots(apps, 4).every(Boolean)).toBe(true)
  })
})
