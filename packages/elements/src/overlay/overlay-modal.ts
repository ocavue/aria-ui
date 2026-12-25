import type { HostElement } from '@aria-ui/core'
import { useEffect } from '@aria-ui/core'
import { isHTMLElement } from '@ocavue/utils'

import type { OverlayStore } from './overlay-store.ts'

/**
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
    const inertElements: HTMLElement[] = []
    let node: HTMLElement = host
    while (node !== doc.body && node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && isHTMLElement(sibling) && !sibling.inert) {
          sibling.inert = true
          inertElements.push(sibling)
        }
      }
      node = node.parentElement
    }

    host.setAttribute('aria-modal', 'true')

    return () => {
      host.removeAttribute('aria-modal')
      for (const element of inertElements) {
        element.inert = false
      }
    }
  })
}
