import type { HostElement } from '@aria-ui/core'
import { useEffect } from '@aria-ui/core'
import { isElementLike } from '@ocavue/utils'

import type { OverlayStore } from './overlay-store.ts'

const escapeLayers: HTMLElement[] = []

/**
 * Closes the overlay when the user dismisses its popup.
 *
 * @internal
 */
export function useOverlayDismiss(
  host: HostElement,
  getOverlayStore: () => OverlayStore | undefined,
): void {
  useEffect(host, () => {
    const store = getOverlayStore()
    if (!store?.getIsOpen()) return

    const controller = new AbortController()
    const listenerOptions = { capture: true, signal: controller.signal }
    const doc = host.ownerDocument
    let hasOutsideTouch = false

    const dismiss = () => {
      if (store.getIsOpen()) store.requestOpenChange(false)
    }

    const isInside = (event: Event) => {
      const path = event.composedPath()
      const anchor = store.getAnchorElement()
      return path.includes(host) || (isElementLike(anchor) && path.includes(anchor))
    }

    const dismissOutside = (event: Event) => {
      if (!isInside(event)) dismiss()
    }

    escapeLayers.push(host)
    controller.signal.addEventListener('abort', () => {
      escapeLayers.splice(escapeLayers.indexOf(host), 1)
    })

    doc.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || event.isComposing) return
        if (escapeLayers[escapeLayers.length - 1] !== host) return
        if (isInside(event)) event.preventDefault()
        dismiss()
      },
      listenerOptions,
    )
    doc.addEventListener(
      'pointerdown',
      (event) => {
        hasOutsideTouch = event.pointerType === 'touch' && !isInside(event)
        if (!hasOutsideTouch) dismissOutside(event)
      },
      listenerOptions,
    )
    doc.addEventListener(
      'click',
      (event) => {
        if (!hasOutsideTouch) return
        hasOutsideTouch = false
        dismissOutside(event)
      },
      listenerOptions,
    )
    doc.addEventListener('focusin', dismissOutside, listenerOptions)

    return () => controller.abort()
  })
}
