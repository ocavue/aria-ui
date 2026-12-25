import { describe, expect, it } from 'vitest'

import { defaultItemFilter } from './listbox-root.ts'

describe('defaultItemFilter', () => {
  it('shows every item when the query is empty', () => {
    expect(defaultItemFilter({ value: '', text: 'Apple', query: '' })).toBe(true)
  })

  it('shows every item when the query is only whitespace or punctuation', () => {
    expect(defaultItemFilter({ value: '', text: 'Apple', query: '   ' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'Apple', query: '#' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'Apple', query: '@/.' })).toBe(true)
  })

  it('matches case-insensitively', () => {
    expect(defaultItemFilter({ value: '', text: 'Banana', query: 'ban' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'banana', query: 'BAN' })).toBe(true)
  })

  it('matches a substring anywhere in the text', () => {
    expect(defaultItemFilter({ value: '', text: 'banana', query: 'nan' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'pineapple', query: 'apple' })).toBe(true)
  })

  it('does not match when the query is absent from the text', () => {
    expect(defaultItemFilter({ value: '', text: 'apple', query: 'xyz' })).toBe(false)
    expect(defaultItemFilter({ value: '', text: '', query: 'apple' })).toBe(false)
  })

  it('ignores punctuation in the query', () => {
    expect(defaultItemFilter({ value: '', text: 'banana', query: '#ban' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'banana', query: 'b.a.n' })).toBe(true)
  })

  it('ignores punctuation in the text', () => {
    expect(defaultItemFilter({ value: '', text: '#banana', query: 'ban' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'c-h-e-r-r-y', query: 'cherry' })).toBe(true)
  })

  it('ignores whitespace on both sides', () => {
    expect(defaultItemFilter({ value: '', text: 'Banana Split', query: 'bananasplit' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'bananasplit', query: 'banana split' })).toBe(true)
  })

  it('drops punctuation entirely, so it never blocks a match', () => {
    // `c++` normalizes to `c`, which matches the text `c`.
    expect(defaultItemFilter({ value: '', text: 'c', query: 'c++' })).toBe(true)
  })

  it('keeps letters and numbers from every script', () => {
    expect(defaultItemFilter({ value: '', text: '日本語', query: '日本' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: '【日本語】', query: '日本' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'Café', query: 'café' })).toBe(true)
    expect(defaultItemFilter({ value: '', text: 'item42', query: '42' })).toBe(true)
  })
})
