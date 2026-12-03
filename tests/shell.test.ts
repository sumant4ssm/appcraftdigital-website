import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { parse } from 'node-html-parser'
import { describe, expect, it } from 'vitest'
import SiteFooter from '../src/components/site/SiteFooter.vue'
import SiteHeader from '../src/components/site/SiteHeader.vue'
import SkipLink from '../src/components/site/SkipLink.vue'
import { apps } from '../src/data/apps'
import type { AppEntry } from '../src/data/types'

const MENU = ['/', '/#apps', '/#approach', '/#contact']
const fourth: AppEntry = { ...apps[0], id: 'fourth-app', name: 'Fourth App', policyUrl: 'https://example.invalid/p.html' }

describe('SiteFooter', () => {
  it('lists every app with its page and privacy policy', () => {
    const footer = mount(SiteFooter)
    for (const app of apps) {
      const page = footer.find(`a[href="/${app.id}/"]`)
      expect(page.exists()).toBe(true)
      expect(page.text()).toBe(app.name)
      expect(footer.find(`a[href="${app.policyUrl}"]`).exists()).toBe(true)
    }
  })

  it('has the contact email', () => {
    expect(mount(SiteFooter).find('a[href="mailto:appcraftdigital@gmail.com"]').exists()).toBe(true)
  })

  it('keeps the year in #year, as the old site did', () => {
    expect(mount(SiteFooter).find('#year').text()).toBe(String(new Date().getFullYear()))
  })

  it('grows with the apps list', () => {
    const footer = mount(SiteFooter, { props: { list: [...apps, fourth] } })
    expect(footer.findAll('a[href$="/"]').filter((a) => /^\/[a-z-]+\/$/.test(a.attributes('href')!))).toHaveLength(4)
    expect(footer.find('a[href="/fourth-app/"]').text()).toBe('Fourth App')
    expect(footer.find('a[href="https://example.invalid/p.html"]').exists()).toBe(true)
  })
})

describe('SiteHeader', () => {
  it('has the four menu links in order', () => {
    const header = mount(SiteHeader, { props: { active: 'home' } })
    expect(header.findAll('.gooey-nav__list:not([aria-hidden]) a').map((a) => a.attributes('href'))).toEqual(MENU)
  })

  it('opens a plain list of the same links from the menu button', async () => {
    const header = mount(SiteHeader, { props: { active: 'apps' } })
    const button = header.find('button[aria-expanded]')
    const list = header.find(`#${button.attributes('aria-controls')}`)
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(list.attributes('hidden')).toBeDefined()
    expect(list.findAll('a').map((a) => a.attributes('href'))).toEqual(MENU)
    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(list.attributes('hidden')).toBeUndefined()
    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('false')
  })
})

describe('SkipLink', () => {
  it('jumps to the main content', () => {
    expect(mount(SkipLink).find('a').attributes('href')).toBe('#main')
  })
})

describe('index.html', () => {
  it('marks the page as running JavaScript from its head, before the first paint', () => {
    const head = parse(readFileSync('index.html', 'utf8')).querySelector('head')!
    const inline = head.querySelectorAll('script').filter((s) => !s.getAttribute('src'))
    expect(inline).toHaveLength(1)
    const classes = new Set<string>()
    const fakeDocument = { documentElement: { classList: { add: (c: string) => classes.add(c) } } }
    new Function('document', inline[0].text)(fakeDocument)
    expect([...classes]).toEqual(['js'])
  })
})
