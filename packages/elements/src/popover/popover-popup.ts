import type { HostElement, State } from '@aria-ui/core'
import { defineCustomElement, onMount, registerCustomElement } from '@aria-ui/core'

import { useOverlayDismiss } from '../overlay/overlay-dismiss.ts'
import { findFirstTabbable, useOverlayFocus } from '../overlay/overlay-focus.ts'
import { useOverlayModal } from '../overlay/overlay-modal.ts'
import {
  OverlayPopupPropsDeclaration,
  setupOverlayPopup,
  type OverlayPopupProps,
} from '../overlay/overlay-popup.ts'

import { PopoverStoreContext, type PopoverStore } from './popover-store.ts'

export interface PopoverPopupProps extends OverlayPopupProps {}

/**
 * @internal
 */
export const PopoverPopupPropsDeclaration = OverlayPopupPropsDeclaration

/**
 * @internal
 */
export function setupPopoverPopup(host: HostElement, _props: State<PopoverPopupProps>) {
  const getStore: () => PopoverStore | undefined = PopoverStoreContext.consume(host)
  setupOverlayPopup(host, getStore)

  useOverlayDismiss(host, getStore, { escape: true, outsidePress: true, focusOut: true })

  const getIsOpenedByHover = () => getStore()?.getIsOpenedByHover() ?? false
  const getIsModal = () => getStore()?.getIsModal() ?? false

  useOverlayModal(host, getStore, () => getIsModal() && !getIsOpenedByHover())

  useOverlayFocus(
    host,
    getStore,
    () => !getIsOpenedByHover(),
    () => findFirstTabbable(host) ?? host,
  )

  onMount(host, () => {
    host.role = 'dialog'
    host.tabIndex = -1
  })
}

/**
 * `<aria-ui-popover-popup>` custom element.
 *
 * Properties: {@link PopoverPopupProps}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-state` | `"open"` when the popover is visible, `"closed"` otherwise |
 */
export class PopoverPopupElement extends defineCustomElement(
  setupPopoverPopup,
  PopoverPopupPropsDeclaration,
) {}

/**
 * @internal
 */
export function registerPopoverPopupElement(): void {
  registerCustomElement('aria-ui-popover-popup', PopoverPopupElement)
}
