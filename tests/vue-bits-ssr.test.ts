// @vitest-environment node
// Each Vue Bits component must render on the server (vite-ssg builds the
// pages in Node), with the props this site passes.
import { createSSRApp, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import BounceCards from '../src/components/vue-bits/BounceCards.vue'
import ChromaGrid from '../src/components/vue-bits/ChromaGrid.vue'
import Folder from '../src/components/vue-bits/Folder.vue'
import GooeyNav from '../src/components/vue-bits/GooeyNav.vue'
import GradientText from '../src/components/vue-bits/GradientText.vue'
import StarBorder from '../src/components/vue-bits/StarBorder.vue'

const render = (comp: Component, props: Record<string, unknown>, slot?: () => unknown) =>
  renderToString(createSSRApp({ render: () => h(comp, props, slot ? { default: slot } : undefined) }))

const shots = [
  { src: '/assets/screens/al-home.webp', alt: 'AppLock Ultra home screen' },
  { src: '/assets/screens/eg-gallery.webp', alt: 'Encrypted Gallery grid' },
  { src: '/assets/screens/iv-home.webp', alt: 'Internet Velocity speed' },
]

describe('Vue Bits components render on the server', () => {
  it('GooeyNav', async () => {
    const html = await render(GooeyNav, {
      items: [
        { label: 'Home', href: '/' },
        { label: 'Apps', href: '/#apps' },
      ],
      activeIndex: 0,
      theme: 'light',
    })
    expect(html).toContain('Apps')
  })

  it('GradientText', async () => {
    const html = await render(
      GradientText,
      { colors: ['#b01d5a', '#5a2fd0', '#ad4306'], animationSpeed: 8 },
      () => 'Lock your apps.',
    )
    expect(html).toContain('Lock your apps.')
  })

  it('BounceCards', async () => {
    const html = await render(BounceCards, {
      images: shots,
      containerWidth: 500,
      containerHeight: 300,
      cardSize: 180,
      enableHover: true,
    })
    expect(html).toContain('al-home.webp')
  })

  it('ChromaGrid', async () => {
    const html = await render(ChromaGrid, {
      items: shots.map((s) => ({ image: s.src, title: s.alt, subtitle: 'x', accent: '#b01d5a', alt: s.alt })),
      columns: 3,
      theme: 'light',
    })
    expect(html).toContain('eg-gallery.webp')
  })

  it('Folder', async () => {
    const html = await render(Folder, { label: 'AppLock Ultra', color: '#b01d5a', openOn: 'hover' })
    expect(html).toBeTruthy()
  })

  it("Folder, in its own colour: the page before any script runs, and what the browser's take-over keeps", async () => {
    // #b01d5a is rgb(176, 29, 90); #fef6e8 is rgb(254, 246, 232).
    const html = await render(Folder, { label: 'AppLock Ultra', color: '#b01d5a', paperColor: '#fef6e8' })
    expect(html).toContain('--folder-rgb:176, 29, 90;')
    expect(html).toContain('--folder-paper:rgb(254, 246, 232);')
    // Short hex and rgb() too.
    expect(await render(Folder, { label: 'x', color: '#b15' })).toContain('--folder-rgb:187, 17, 85;')
    expect(await render(Folder, { label: 'x', color: 'rgb(1, 2, 3)' })).toContain('--folder-rgb:1, 2, 3;')
  })

  it('StarBorder', async () => {
    const html = await render(StarBorder, { as: 'a', color: '#ffffff', theme: 'dark' }, () => 'Suggest an app')
    expect(html).toContain('Suggest an app')
  })
})
