import type { HostElement, State } from '@aria-ui/core'
import { defineCustomElement, onMount, registerCustomElement, useEffect } from '@aria-ui/core'

import {
  OverlayPopupPropsDeclaration,
  setupOverlayPopup,
  type OverlayPopupProps,
} from '../overlay/overlay-popup.ts'

import { TooltipStoreContext } from './tooltip-store.ts'

export interface TooltipPopupProps extends OverlayPopupProps {}

/**
 * @internal
 */
export const TooltipPopupPropsDeclaration = OverlayPopupPropsDeclaration

/**
 * @internal
 */
export function setupTooltipPopup(host: HostElement, _props: State<TooltipPopupProps>) {
  const getStore = TooltipStoreContext.consume(host)
  setupOverlayPopup(host, getStore)

  useEffect(host, () => {
    const store = getStore()
    if (!store?.getIsOpen()) return

    const controller = new AbortController()
    host.ownerDocument.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' && !event.isComposing) store.requestOpenChange(false)
      },
      { capture: true, signal: controller.signal },
    )

    return () => controller.abort()
  })

  onMount(host, () => {
    host.role = 'tooltip'
  })
}

/**
 * `<aria-ui-tooltip-popup>` custom element.
 *
 * Properties: {@link TooltipPopupProps}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-state` | `"open"` when the tooltip is visible, `"closed"` otherwise |
 */
export class TooltipPopupElement extends defineCustomElement(
  setupTooltipPopup,
  TooltipPopupPropsDeclaration,
) {}

/**
 * @internal
 */
export function registerTooltipPopupElement(): void {
  registerCustomElement('aria-ui-tooltip-popup', TooltipPopupElement)
}
