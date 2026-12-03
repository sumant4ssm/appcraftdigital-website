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

/** Makes matchMedia report a touch screen: (hover: none) matches. */
export function stubTouchScreen() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(hover: none)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    })),
  )
}
