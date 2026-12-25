import { beforeEach, describe, expect, test } from 'vitest'

import { getNearestOverflowAncestor } from './get-nearest-overflow-ancestor.ts'

describe('getNearestOverflowAncestor', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  function appendDiv(parent: Node, style: string): HTMLElement {
    const div = document.createElement('div')
    div.setAttribute('style', style)
    parent.appendChild(div)
    return div
  }

  test('returns body when no ancestor clips', () => {
    const parent = appendDiv(document.body, '')
    const child = appendDiv(parent, '')
    expect(getNearestOverflowAncestor(child)).toBe(document.body)
  })

  test('returns the nearest ancestor with a non-visible overflow', () => {
    const outer = appendDiv(document.body, 'overflow: auto')
    const inner = appendDiv(outer, 'overflow-y: hidden')
    const middle = appendDiv(inner, '')
    const child = appendDiv(middle, '')
    expect(getNearestOverflowAncestor(child)).toBe(inner)
  })

  test('skips the element itself', () => {
    const parent = appendDiv(document.body, 'overflow: scroll')
    const child = appendDiv(parent, 'overflow: scroll')
    expect(getNearestOverflowAncestor(child)).toBe(parent)
  })

  test('skips an inline ancestor', () => {
    const outer = appendDiv(document.body, 'overflow: auto')
    const inline = appendDiv(outer, 'overflow: auto; display: inline')
    const child = appendDiv(inline, '')
    expect(getNearestOverflowAncestor(child)).toBe(outer)
  })

  test('crosses a shadow root to its host', () => {
    const outer = appendDiv(document.body, 'overflow: auto')
    const host = appendDiv(outer, '')
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const child = appendDiv(shadowRoot, '')
    expect(getNearestOverflowAncestor(child)).toBe(outer)
  })

  test('follows the assigned slot of a slotted node', () => {
    const host = appendDiv(document.body, '')
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const scroller = appendDiv(shadowRoot, 'overflow: auto')
    scroller.appendChild(document.createElement('slot'))
    const child = appendDiv(host, '')
    expect(getNearestOverflowAncestor(child)).toBe(scroller)
  })
})
