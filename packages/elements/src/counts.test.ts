import { noop } from '@ocavue/utils'
import { effect } from 'alien-signals'
import { html, render } from 'lit-html'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'

import { registerElements } from './index.ts'

vi.mock(import('alien-signals'), { spy: true })

function countAttributeWrites(target: Node, action: VoidFunction): number {
  const observer = new MutationObserver(noop)
  observer.observe(target, { attributes: true, subtree: true })
  action()
  const count = observer.takeRecords().length
  observer.disconnect()
  return count
}

describe('counts', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    registerElements()
    vi.mocked(effect).mockClear()
  })

  test('mounting a tooltip', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const writes = countAttributeWrites(container, () => {
      render(
        html`
          <aria-ui-tooltip-root>
            <aria-ui-tooltip-trigger>Trigger</aria-ui-tooltip-trigger>
            <aria-ui-tooltip-positioner>
              <aria-ui-tooltip-popup>Content</aria-ui-tooltip-popup>
            </aria-ui-tooltip-positioner>
          </aria-ui-tooltip-root>
        `,
        container,
      )
    })
    expect({ effects: vi.mocked(effect).mock.calls.length, writes }).toEqual({
      effects: 35,
      writes: 8,
    })
  })

  test('moving the highlight in a listbox of 100 items', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const values = Array.from({ length: 100 }, (_, index) => `item-${index}`)
    render(
      html`
        <aria-ui-listbox-root data-testid="root" .autoHighlight=${true}>
          ${values.map((value) => html`<aria-ui-listbox-item value=${value}>${value}</aria-ui-listbox-item>`)}
        </aria-ui-listbox-root>
      `,
      container,
    )
    const root = page.getByTestId('root')
    await expect
      .element(page.getByText('item-0', { exact: true }))
      .toHaveAttribute('data-highlighted', '')

    const writes = countAttributeWrites(container, () => {
      root
        .element()
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(writes).toBe(2)
  })
})
