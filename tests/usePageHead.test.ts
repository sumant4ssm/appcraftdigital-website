// @vitest-environment node
import { createHead, renderSSRHead } from '@unhead/vue/server'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { usePageHead } from '../src/composables/usePageHead'
import { appById } from '../src/data/apps'

describe('usePageHead', () => {
  it("writes an app page's head tags", async () => {
    const head = appById('applock-ultra')!.content.head
    const app = createSSRApp(defineComponent({ setup: () => (usePageHead(head), () => h('div')) }))
    const unhead = createHead()
    app.use(unhead)
    await renderToString(app)
    const out = await renderSSRHead(unhead)
    const all = Object.values(out).join('\n')

    expect(all).toContain(`<title>${head.title.replace('&', '&amp;')}</title>`)
    expect(all).toContain('<link rel="canonical" href="https://appcraftdigital.co.in/applock-ultra/">')
    expect(all).toContain('<meta property="og:image" content="https://appcraftdigital.co.in/assets/og/applock-ultra.png">')
    expect(all).toContain('<meta name="theme-color" content="#fbf7f1">')
    const scripts = [...all.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    expect(scripts).toHaveLength(3)
    expect(scripts.map((m) => JSON.parse(m[1]))).toEqual(head.jsonLd)
  })
})
