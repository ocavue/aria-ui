import type { HostElement } from '@aria-ui/core'
import {
  createSignal,
  defineCustomElement,
  defineProps,
  registerCustomElement,
  type State,
} from '@aria-ui/core'

import { OpenChangeCompleteEvent } from '../overlay/open-change-complete-event.ts'
import { OpenChangeEvent } from '../overlay/open-change-event.ts'
import {
  OverlayRootPropsDeclaration,
  useOverlayStore,
  type OverlayRootProps,
} from '../overlay/overlay-root.ts'

import { PopoverStoreContext } from './popover-store.ts'

export { OpenChangeCompleteEvent, OpenChangeEvent }

export interface PopoverRootProps extends OverlayRootProps {
  /**
   * Whether the popover is modal while it is open.
   *
   * A modal popover makes the page outside the popup and its trigger `inert`
   * and sets `aria-modal="true"` on the popup. The page can still scroll. A popover
   * that was opened by hover is not modal.
   *
   * @default false
   */
  modal: boolean
}

/**
 * @internal
 */
export const PopoverRootPropsDeclaration = defineProps<PopoverRootProps>({
  ...OverlayRootPropsDeclaration,
  modal: {
    default: false,
    attribute: 'modal',
    type: 'boolean',
  },
})

export interface PopoverRootEvents {
  /**
   * Emitted when the popover is opened or closed.
   */
  openChange: OpenChangeEvent
  /**
   * Emitted after the popover finishes opening or closing, including its animations.
   */
  openChangeComplete: OpenChangeCompleteEvent
}

/**
 * @internal
 */
export function setupPopoverRoot(host: HostElement, props: State<PopoverRootProps>) {
  const overlayStore = useOverlayStore(host, props)
  const isOpenedByHover = createSignal(false)
  PopoverStoreContext.provide(host, {
    ...overlayStore,
    getIsModal: props.modal.get,
    getIsOpenedByHover: isOpenedByHover.get,
    setIsOpenedByHover: isOpenedByHover.set,
  })
}

/**
 * `<aria-ui-popover-root>` custom element.
 *
 * Properties: {@link PopoverRootProps}
 *
 * Events: {@link PopoverRootEvents}
 */
export class PopoverRootElement extends defineCustomElement(
  setupPopoverRoot,
  PopoverRootPropsDeclaration,
) {}

/**
 * @internal
 */
export function registerPopoverRootElement(): void {
  registerCustomElement('aria-ui-popover-root', PopoverRootElement)
}
