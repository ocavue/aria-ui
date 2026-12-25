import { sleep } from '@ocavue/utils'
import { html, render, type TemplateResult } from 'lit-html'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'

import { registerElements } from '../index.ts'

import { position } from './positioning.ts'

function renderTemplate(template: TemplateResult) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  render(template, container)
  return container
}

function getPositioner(): HTMLElement {
  const positioner = document.querySelector('aria-ui-popover-positioner')
  if (!positioner) throw new Error('positioner not found')
  return positioner
}

function getComputedTranslate(element: HTMLElement): { x: number; y: number } {
  const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform)
  return { x: matrix.m41, y: matrix.m42 }
}

function getInlineTranslate(element: HTMLElement): { x: number; y: number } {
  const matrix = new DOMMatrixReadOnly(element.style.transform)
  return { x: matrix.m41, y: matrix.m42 }
}

const TEMPLATE = html`
  <div data-testid="spacer" style="height: 100px"></div>
  <div data-testid="wrapper" style="padding: 50px">
    <aria-ui-popover-root .open=${true}>
      <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
      <aria-ui-popover-positioner>
        <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
      </aria-ui-popover-positioner>
    </aria-ui-popover-root>
  </div>
`

describe('position', () => {
  let stop: VoidFunction | undefined

  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(() => {
    stop?.()
    stop = undefined
  })

  function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve))
  }

  function getGap(reference: Element, floating: Element) {
    const referenceRect = reference.getBoundingClientRect()
    const floatingRect = floating.getBoundingClientRect()
    const referenceCenterX = referenceRect.x + referenceRect.width / 2
    const floatingCenterX = floatingRect.x + floatingRect.width / 2
    return {
      x: Math.round(floatingCenterX - referenceCenterX),
      y: Math.round(floatingRect.y - referenceRect.bottom),
    }
  }

  test('follows the reference element until it is stopped', async () => {
    const container = renderTemplate(html`
      <div style="padding: 100px">
        <button data-testid="reference" style="width: 100px">Reference</button>
        <div data-testid="floating" style="box-sizing: border-box; width: 80px">Floating</div>
      </div>
    `)
    const reference = container.querySelector<HTMLElement>('[data-testid="reference"]')
    const floating = container.querySelector<HTMLElement>('[data-testid="floating"]')
    if (!reference || !floating) throw new Error('reference or floating not found')

    stop = position(floating, reference, { placement: 'bottom', offset: 10 })
    await expect.poll(() => getGap(reference, floating)).toEqual({ x: 0, y: 10 })

    reference.style.width = '200px'
    await nextFrame()
    await nextFrame()
    expect(getGap(reference, floating)).toEqual({ x: 0, y: 10 })

    stop()
    reference.style.width = '300px'
    await nextFrame()
    await nextFrame()
    expect(getGap(reference, floating)).toEqual({ x: -50, y: 10 })
  })

  test('accepts a virtual reference element', async () => {
    const container = renderTemplate(html`<div data-testid="floating">Floating</div>`)
    const floating = container.querySelector<HTMLElement>('[data-testid="floating"]')
    if (!floating) throw new Error('floating not found')

    const reference = {
      getBoundingClientRect: () => new DOMRect(200, 100, 40, 20),
    }

    stop = position(floating, reference, { placement: 'bottom-start', offset: 0 })
    await expect
      .poll(() => {
        const rect = floating.getBoundingClientRect()
        return { x: Math.round(rect.x), y: Math.round(rect.y) }
      })
      .toEqual({ x: 200, y: 120 })
  })

  test('reports when the reference element is clipped', async () => {
    const container = renderTemplate(html`
      <div data-testid="scroller" style="height: 100px; overflow: auto">
        <button data-testid="reference">Reference</button>
        <div style="height: 1000px"></div>
      </div>
      <div data-testid="floating">Floating</div>
    `)
    const scroller = container.querySelector<HTMLElement>('[data-testid="scroller"]')
    const reference = container.querySelector<HTMLElement>('[data-testid="reference"]')
    const floating = container.querySelector<HTMLElement>('[data-testid="floating"]')
    if (!scroller || !reference || !floating) throw new Error('elements not found')

    const changes: boolean[] = []
    stop = position(floating, reference, {
      placement: 'bottom',
      hide: true,
      onHiddenChange: (hidden) => {
        changes.push(hidden)
      },
    })
    await expect.poll(() => floating.style.transform).toMatch(/translate\(/)
    expect(changes).toEqual([])

    scroller.scrollTop = 500
    await expect.poll(() => changes).toEqual([true])

    scroller.scrollTop = 0
    await expect.poll(() => changes).toEqual([true, false])
  })
})

describe('overlay positioning with a hidden anchor', () => {
  let transitionStyle: HTMLStyleElement | undefined

  beforeEach(() => {
    document.body.innerHTML = ''
    registerElements()
  })

  afterEach(() => {
    transitionStyle?.remove()
    transitionStyle = undefined
  })

  function installSlowTransformTransition() {
    transitionStyle = document.createElement('style')
    transitionStyle.textContent =
      'aria-ui-popover-positioner { transition: transform 10000s linear; }'
    document.head.appendChild(transitionStyle)
  }

  test('keeps the last position while the anchor is not rendered', async () => {
    const container = renderTemplate(TEMPLATE)
    await expect.element(page.getByTestId('popup')).toBeVisible()

    const positioner = getPositioner()
    await expect.poll(() => positioner.style.transform).toMatch(/translate\(/)
    const openTransform = positioner.style.transform

    // Hide the whole subtree; the trigger's rect collapses to a zero rect at
    // the viewport origin. Positioning against it would park the positioner
    // near the origin.
    const wrapper = container.querySelector<HTMLElement>('[data-testid="wrapper"]')
    if (!wrapper) throw new Error('wrapper not found')
    wrapper.style.display = 'none'
    // Give autoUpdate's ResizeObserver time to react to the hidden elements.
    await sleep(200)
    expect(positioner.style.transform).toBe(openTransform)

    wrapper.style.display = ''
    await expect.poll(() => positioner.style.transform).toBe(openTransform)
  })

  test('repositions without transition after the anchor is rendered again', async () => {
    installSlowTransformTransition()

    const container = renderTemplate(TEMPLATE)
    await expect.element(page.getByTestId('popup')).toBeVisible()

    const positioner = getPositioner()
    await expect.poll(() => positioner.style.transform).toMatch(/translate\(/)
    const openTransform = positioner.style.transform

    const wrapper = container.querySelector<HTMLElement>('[data-testid="wrapper"]')
    const spacer = container.querySelector<HTMLElement>('[data-testid="spacer"]')
    if (!wrapper || !spacer) throw new Error('wrapper or spacer not found')

    // Move the anchor while it is not rendered, so the positioner must jump
    // to a different position when the anchor shows up again.
    wrapper.style.display = 'none'
    await sleep(200)
    spacer.style.height = '400px'
    wrapper.style.display = ''

    await expect.poll(() => positioner.style.transform).not.toBe(openTransform)

    // The new position must be applied without animating from the old one:
    // with the slow transform transition above, an animated move would keep
    // the computed transform near the old position for hours.
    await expect
      .poll(() => {
        const computed = getComputedTranslate(positioner)
        const target = getInlineTranslate(positioner)
        return Math.abs(computed.x - target.x) < 0.5 && Math.abs(computed.y - target.y) < 0.5
      })
      .toBe(true)
  })
})
