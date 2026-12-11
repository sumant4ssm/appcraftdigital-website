// On screens with a mouse the privacy folders open on hover; keyboard users
// must still be able to open one and reach its papers (Codex review 1, point 3).
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Folder from '../src/components/vue-bits/Folder.vue'

const papers = [{ title: 'Privacy policy' }, { title: 'Terms of service' }, { title: 'Support' }]

describe('Folder opened from the keyboard', () => {
  it.each(['Enter', ' '])('opens with %j in hover mode and makes its papers reachable', async (key) => {
    const folder = mount(Folder, {
      props: { label: 'AppLock Ultra', color: '#b01d5a', items: papers, openOn: 'hover', draggable: false, zoomOnClick: false },
      attachTo: document.body,
    })
    const stage = folder.find('.folder-stage')
    expect(stage.attributes('aria-expanded')).toBe('false')
    await stage.trigger('keydown', { key })
    expect(stage.attributes('aria-expanded')).toBe('true')
    const tabbable = folder.findAll('[tabindex="0"]').filter((el) => el.element !== stage.element)
    expect(tabbable).toHaveLength(papers.length)
    await stage.trigger('keydown', { key })
    expect(stage.attributes('aria-expanded')).toBe('false')
    folder.unmount()
  })

  // Codex review 2, point 4: a held key repeats; only the first press counts.
  it('ignores the repeats of a held key', async () => {
    const folder = mount(Folder, {
      props: { label: 'AppLock Ultra', color: '#b01d5a', items: papers, openOn: 'hover', draggable: false, zoomOnClick: false },
      attachTo: document.body,
    })
    const stage = folder.find('.folder-stage')
    await stage.trigger('keydown', { key: 'Enter' })
    for (let i = 0; i < 3; i++) {
      await stage.trigger('keydown', { key: 'Enter', repeat: true })
      expect(stage.attributes('aria-expanded')).toBe('true')
    }
    folder.unmount()
  })

  it('still ignores a click in hover mode (the pointer opens it by hovering)', async () => {
    const folder = mount(Folder, {
      props: { label: 'AppLock Ultra', color: '#b01d5a', items: papers, openOn: 'hover', draggable: false, zoomOnClick: false },
      attachTo: document.body,
    })
    await folder.find('.folder-stage').trigger('click')
    expect(folder.find('.folder-stage').attributes('aria-expanded')).toBe('false')
    folder.unmount()
  })
})
