import { createHead } from '@unhead/vue/client'
import { mount, type ComponentMountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import { vi } from 'vitest'

/** Mounts a page component with the head manager it needs (usePageHead). */
export function mountPage<T extends Component>(component: T, options: ComponentMountingOptions<T> = {}) {
  return mount(component, {
    ...options,
    global: { ...options.global, plugins: [...(options.global?.plugins ?? []), createHead()] },
  } as ComponentMountingOptions<T>)
}

/** Makes matchMedia report the given media queries as matching, and no others. */
export function stubMedia(matching: string[]) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: matching.includes(query),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    })),
  )
}

/** Makes matchMedia report a touch screen: (hover: none) matches. */
export function stubTouchScreen() {
  stubMedia(['(hover: none)'])
}
