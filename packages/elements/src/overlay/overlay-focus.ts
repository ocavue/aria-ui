import type { HostElement } from '@aria-ui/core'
import { useEffect } from '@aria-ui/core'
import { isElementHidden } from '@aria-ui/utils'

import type { OverlayStore } from './overlay-store.ts'

const TABBABLE_SELECTOR =
  'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]'

function isTabbable(element: HTMLElement): boolean {
  return element.tabIndex >= 0 && !element.matches(':disabled') && !isElementHidden(element)
}

/**
 * Returns the first element in the container that the Tab key can reach.
 *
 * @internal
 */
export function findFirstTabbable(container: HTMLElement): HTMLElement | undefined {
  for (const element of container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)) {
    if (isTabbable(element)) return element
  }
}

/**
 * Returns the elements in the container that the Tab key can reach, in
 * document order.
 *
 * @internal
 */
export function findTabbables(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(isTabbable)
}

/**
 * Moves focus into the popup when the overlay opens, and returns focus to the
 * element that had it before when the overlay closes.
 *
 * @internal
 */
export function useOverlayFocus(
  host: HostElement,
  getOverlayStore: () => OverlayStore | undefined,
  getEnabled: () => boolean,
  getInitialFocus: () => HTMLElement,
): void {
  useEffect(host, () => {
    const store = getOverlayStore()
    if (!store?.getIsOpen() || !getEnabled()) return

    const doc = host.ownerDocument
    const previous = doc.activeElement
    const frame = requestAnimationFrame(() => {
      getInitialFocus().focus()
    })

    return () => {
      cancelAnimationFrame(frame)

      const active = doc.activeElement
      if (active && active !== doc.body && !host.contains(active)) return

      const anchor = store.getAnchorElement()
      const anchorElement = anchor instanceof HTMLElement ? anchor : undefined
      const targets = [previous, anchorElement, anchorElement && findFirstTabbable(anchorElement)]
      for (const target of targets) {
        if (target instanceof HTMLElement && target !== doc.body && !host.contains(target)) {
          target.focus()
          if (doc.activeElement === target) return
        }
      }
    }
  })
}
