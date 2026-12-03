// Our local change to ChromaGrid: an #info slot that replaces the card text,
// so each card can hold board C's name, line, chips and links.
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChromaGrid from '../src/components/vue-bits/ChromaGrid.vue'

describe('ChromaGrid #info slot', () => {
  it('replaces the built-in card text with the slot', () => {
    const items = [
      { image: '/a.webp', title: 'One', subtitle: 'first', accent: '#b01d5a', alt: 'one' },
      { image: '/b.webp', title: 'Two', subtitle: 'second', accent: '#5a2fd0', alt: 'two' },
    ]
    const wrapper = mount(ChromaGrid, {
      props: { items, columns: 2, theme: 'light' },
      slots: { info: `<template #info="{ item }"><h3>{{ item.title }}</h3><a href="/x/">More</a></template>` },
    })
    expect(wrapper.findAll('h3')).toHaveLength(2)
    expect(wrapper.findAll('a[href="/x/"]')).toHaveLength(2)
    expect(wrapper.findAll('img')).toHaveLength(4)
    expect(wrapper.find('.chroma-title').exists()).toBe(false)
  })
})
