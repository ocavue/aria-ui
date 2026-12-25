import type { HostElement } from '@aria-ui/core'
import { useEffect } from '@aria-ui/core'
import { isElementHidden } from '@aria-ui/utils'
import { isElementLike, isHTMLElement } from '@ocavue/utils'

import type { OverlayStore } from './overlay-store.ts'

const TABBABLE_SELECTOR =
  'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]'

/**
 * @internal
 */
export function findFirstTabbable(container: HTMLElement): HTMLElement | undefined {
  for (const element of container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)) {
    if (element.tabIndex >= 0 && !element.matches(':disabled') && !isElementHidden(element)) {
      return element
    }
  }
}

/**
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
      const anchorElement = isElementLike(anchor) && isHTMLElement(anchor) ? anchor : undefined
      const targets = [previous, anchorElement, anchorElement && findFirstTabbable(anchorElement)]
      for (const target of targets) {
        if (target && isHTMLElement(target) && target !== doc.body && !host.contains(target)) {
          target.focus({ preventScroll: true })
          if (doc.activeElement === target) return
        }
      }
    }
  })
}
