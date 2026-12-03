// Our local change to StarBorder: attributes such as href reach the element
// it renders (upstream drops everything but class, style and listeners).
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StarBorder from '../src/components/vue-bits/StarBorder.vue'

describe('StarBorder attributes', () => {
  it('passes href, class and aria attributes to the rendered link', () => {
    const wrapper = mount(StarBorder, {
      props: { as: 'a' },
      attrs: { href: 'mailto:someone@example.com?subject=App%20idea', class: 'extra', 'aria-describedby': 'x' },
      slots: { default: 'Suggest an app' },
    })
    const a = wrapper.find('a')
    expect(a.attributes('href')).toBe('mailto:someone@example.com?subject=App%20idea')
    expect(a.attributes('aria-describedby')).toBe('x')
    expect(a.classes()).toEqual(expect.arrayContaining(['star-border', 'extra']))
    expect(a.text()).toBe('Suggest an app')
  })

  it('keeps a button a button', () => {
    expect(mount(StarBorder, { slots: { default: 'Go' } }).find('button').attributes('type')).toBe('button')
  })
})
