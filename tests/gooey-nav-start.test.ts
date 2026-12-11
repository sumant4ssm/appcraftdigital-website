// The gooey menu's effect (a WebGL surface and a measure of the menu) starts
// once the browser is idle, not inside the mount: on a slowed phone it took
// about 1.7 s before the page could first appear.
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GooeyNav from '../src/components/vue-bits/GooeyNav.vue'

const items = [
  { label: 'Home', href: '/' },
  { label: 'Apps', href: '/#apps' },
]

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function setup() {
  let idle: (() => void) | undefined
  const requestIdleCallback = vi.fn((cb: () => void) => {
    idle = cb
    return 1
  })
  vi.stubGlobal('requestIdleCallback', requestIdleCallback)
  vi.stubGlobal('cancelIdleCallback', vi.fn())
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const nav = mount(GooeyNav, { props: { items, activeIndex: 0, theme: 'light' }, attachTo: document.body })
  return { nav, getContext, requestIdleCallback, runIdle: () => idle?.() }
}

describe('GooeyNav starts its effect when the browser is idle', () => {
  it('does not build the effect during the mount', () => {
    const { nav, getContext, requestIdleCallback } = setup()
    expect(getContext).not.toHaveBeenCalled()
    expect(requestIdleCallback).toHaveBeenCalledTimes(1)
    nav.unmount()
  })

  it('builds it once the browser is idle', () => {
    const { nav, getContext, runIdle } = setup()
    runIdle()
    expect(getContext).toHaveBeenCalledWith('webgl2', expect.anything())
    nav.unmount()
  })

  it('never builds it for a menu that went away first', () => {
    const { nav, getContext, runIdle } = setup()
    nav.unmount()
    runIdle()
    expect(getContext).not.toHaveBeenCalled()
  })
})
