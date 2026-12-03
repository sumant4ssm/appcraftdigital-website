import { describe, expect, it } from 'vitest'
import { countWord } from '../src/data/countWord'

describe('countWord', () => {
  it('writes small counts as a capitalised word', () => {
    expect(countWord(3)).toBe('Three')
    expect(countWord(4)).toBe('Four')
    expect(countWord(10)).toBe('Ten')
  })

  it('writes the word in lower case on request', () => {
    expect(countWord(3, { lower: true })).toBe('three')
  })

  it('writes counts above ten as digits', () => {
    expect(countWord(11)).toBe('11')
  })
})
