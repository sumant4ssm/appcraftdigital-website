import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ChromaGrid from '../src/components/vue-bits/ChromaGrid.vue'
import Folder from '../src/components/vue-bits/Folder.vue'
import { apps } from '../src/data/apps'
import { heroShots } from '../src/data/home'
import type { AppEntry } from '../src/data/types'
import HomePage from '../src/pages/HomePage.vue'
import { mountPage, stubTouchScreen } from './helpers'

const fourth: AppEntry = {
  ...apps[0],
  id: 'fourth-app',
  name: 'Fourth App',
  playUrl: 'https://play.google.com/store/apps/details?id=example.fourth',
  policyUrl: 'https://sumant4ssm.github.io/fourth-app-legal/privacy-policy.html',
}

afterEach(() => vi.unstubAllGlobals())

describe('HomePage', () => {
  it('counts three apps and has one headline', () => {
    const page = mountPage(HomePage)
    expect(page.text()).toContain('Three free Android apps')
    expect(page.text()).toContain('Three apps. One promise.')
    const h1 = page.findAll('h1')
    expect(h1).toHaveLength(1)
    expect(h1[0].text().trim()).toBe('Lock your apps.Encrypt your photos.Watch your data.')
  })

  it('counts a fourth app by itself', () => {
    const page = mountPage(HomePage, { props: { list: [...apps, fourth] } })
    expect(page.text()).toContain('Four free Android apps')
    expect(page.text()).toContain('Four apps. One promise.')
    expect(page.findAll('#lineup .chroma-card')).toHaveLength(4)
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
    const page = mountPage(HomePage, { props: { list: [...apps, fourth] } })
    const section = page.find('#policies')
    expect(section.findAll('.folder-root')).toHaveLength(4)
    for (const app of [...apps, fourth]) expect(section.find(`a[href="${app.policyUrl}"]`).exists()).toBe(true)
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
    expect(names(5)).toEqual(['al-lock.webp', 'eg-gallery.webp', 'al-home.webp', 'iv-home.webp', 'eg-home.webp'])
  })

  it('never asks for more screenshots than there are', () => {
    const two = heroShots(apps.slice(0, 1), 5)
    expect(two.map((s) => s.src.split('/').pop())).toEqual(['al-lock.webp', 'al-home.webp'])
    expect(heroShots(apps, 4).every(Boolean)).toBe(true)
  })
})
