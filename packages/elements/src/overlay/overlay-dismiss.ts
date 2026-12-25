import type { HostElement } from '@aria-ui/core'
import { useEffect } from '@aria-ui/core'

import type { OverlayStore } from './overlay-store.ts'

/**
 * @internal
 */
export interface OverlayDismissOptions {
  /**
   * Whether the Escape key closes the overlay. Only the overlay that opened
   * last handles the key.
   */
  escape: boolean

  /**
   * Whether a press outside the popup and its anchor closes the overlay.
   */
  outsidePress: boolean

  /**
   * Whether the overlay closes when focus moves outside the popup and its
   * anchor.
   */
  focusOut: boolean
}

const escapeLayers: HTMLElement[] = []

/**
 * Closes the overlay when the user dismisses its popup.
 *
 * @internal
 */
export function useOverlayDismiss(
  host: HostElement,
  getOverlayStore: () => OverlayStore | undefined,
  options: OverlayDismissOptions,
): void {
  useEffect(host, () => {
    const store = getOverlayStore()
    if (!store?.getIsOpen()) return

    const controller = new AbortController()
    const listenerOptions = { capture: true, signal: controller.signal }
    const doc = host.ownerDocument

    const dismiss = () => {
      if (store.getIsOpen()) store.requestOpenChange(false)
    }

    const dismissOutside = (event: Event) => {
      const path = event.composedPath()
      if (path.includes(host)) return
      const anchor = store.getAnchorElement()
      if (anchor instanceof Element && path.includes(anchor)) return
      dismiss()
    }

    if (options.escape) {
      escapeLayers.push(host)
      controller.signal.addEventListener('abort', () => {
        escapeLayers.splice(escapeLayers.indexOf(host), 1)
      })
      doc.addEventListener(
        'keydown',
        (event) => {
          if (event.key !== 'Escape' || event.isComposing) return
          if (escapeLayers[escapeLayers.length - 1] !== host) return
          dismiss()
        },
        listenerOptions,
      )
    }
    if (options.outsidePress) {
      doc.addEventListener('pointerdown', dismissOutside, listenerOptions)
    }
    if (options.focusOut) {
      doc.addEventListener('focusin', dismissOutside, listenerOptions)
    }

    return () => controller.abort()
  })
}
