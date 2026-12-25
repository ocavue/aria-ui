import type { HostElement } from '@aria-ui/core'
import { useEffect } from '@aria-ui/core'

import { findTabbables } from './overlay-focus.ts'
import type { OverlayStore } from './overlay-store.ts'

/**
 * Makes the popup modal while the overlay is open: keeps Tab focus inside the
 * popup, sets `inert` on the elements outside the popup, and sets `aria-modal`
 * on the popup.
 *
 * @internal
 */
export function useOverlayModal(
  host: HostElement,
  getOverlayStore: () => OverlayStore | undefined,
  getEnabled: () => boolean,
): void {
  useEffect(host, () => {
    if (!getOverlayStore()?.getIsOpen() || !getEnabled()) return

    const doc = host.ownerDocument
    const controller = new AbortController()

    const inertElements: HTMLElement[] = []
    let node: HTMLElement = host
    while (node !== doc.body && node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true
          inertElements.push(sibling)
        }
      }
      node = node.parentElement
    }

    host.setAttribute('aria-modal', 'true')

    host.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Tab' || event.defaultPrevented) return
        const tabbables = findTabbables(host)
        const active = doc.activeElement
        const from = event.shiftKey ? tabbables.at(0) : tabbables.at(-1)
        const to = event.shiftKey ? tabbables.at(-1) : tabbables.at(0)
        if (active === from || (event.shiftKey && active === host) || !to) {
          event.preventDefault()
          to?.focus()
        }
      },
      { signal: controller.signal },
    )

    return () => {
      controller.abort()
      host.removeAttribute('aria-modal')
      for (const element of inertElements) {
        element.inert = false
      }
    }
  })
}
