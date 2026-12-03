// Touch screens report (hover: none): there the app cards show in colour and
// the folders open on tap. Before mount (and on the server) the answer is false.
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, type Ref } from 'vue'
import { useHoverNone } from '../src/composables/useHoverNone'

function stubMatchMedia(matches: boolean) {
  const listeners = new Set<(e: { matches: boolean }) => void>()
  const mql = {
    matches,
    media: '(hover: none)',
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.delete(fn),
  }
  vi.stubGlobal('matchMedia', vi.fn((q: string) => ({ ...mql, media: q })))
  return {
    fire(next: boolean) {
      mql.matches = next
      listeners.forEach((fn) => fn({ matches: next }))
    },
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('useHoverNone', () => {
  it('is false before mount, then follows (hover: none)', async () => {
    const media = stubMatchMedia(true)
    let state!: Ref<boolean>
    let beforeMount: boolean | undefined
    const Probe = defineComponent({
      setup() {
        state = useHoverNone()
        beforeMount = state.value
        return () => h('span', String(state.value))
      },
    })
    const wrapper = mount(Probe)
    expect(beforeMount).toBe(false)
    expect(state.value).toBe(true)
    media.fire(false)
    expect(state.value).toBe(false)
    wrapper.unmount()
  })
})
