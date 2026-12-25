import type { HostElement } from '@aria-ui/core'
import { computed, defineProps, onMount, useEffect, type State } from '@aria-ui/core'
import {
  FeatureDetection,
  useDataState,
  useDisabledMountTransitionStyle,
  useElementId,
  useTransitionStatus,
} from '@aria-ui/utils'
import type {
  AutoUpdateOptions,
  Boundary,
  ElementContext,
  OffsetOptions,
  Placement,
  RootBoundary,
} from '@floating-ui/dom'

import type { OverlayStore } from './overlay-store.ts'
import { updatePlacement } from './positioning.ts'

export interface OverlayPositionerProps {
  /**
   * The strategy to use for positioning
   *
   * @default "absolute"
   */
  strategy: 'absolute' | 'fixed'

  /**
   * The initial placement of the floating element
   *
   * @default "top"
   */
  placement: Placement

  /**
   * Options to activate auto-update listeners
   *
   * @see https://floating-ui.com/docs/autoUpdate
   *
   * @default true
   */
  autoUpdate: boolean | AutoUpdateOptions

  /**
   * Whether to use the browser Popover API to place the floating element on
   * top of other page content.
   *
   * @default true
   */
  hoist: boolean

  /**
   * The distance between the reference and floating element.
   *
   * @default 6
   */
  offset: OffsetOptions

  /**
   * Whether to flip the `placement` in order to keep it in view when the
   * preferred placement(s) will overflow the clipping boundary. You can also
   * provide an array of placements to try sequentially if the preferred
   * `placement` does not fit.
   *
   * @default true
   */
  flip: boolean | Placement[]

  /**
   * Whether the floating element should shift to keep it in view.
   *
   * @default true
   */
  shift: boolean

  /**
   * Whether the floating element can overlap the reference element to keep it
   * in view.
   *
   * @default false
   */
  overlap: boolean

  /**
   * Whether to constrain the floating element's width and height to not exceed
   * the viewport.
   *
   * @default false
   */
  fitViewport: boolean

  /**
   * Whether to constrain the floating element's width so that it matches the
   * reference element.
   *
   * @default false
   */
  sameWidth: boolean

  /**
   * Whether to constrain the floating element's height so that it matches the
   * reference element.
   *
   * @default false
   */
  sameHeight: boolean

  /**
   * Whether to improve positioning for inline reference elements that span over
   * multiple lines.
   *
   * @default false
   */
  inline: boolean

  /**
   * Whether to hide the floating element when the reference element or the
   * floating element is fully clipped.
   *
   * @default false
   */
  hide: boolean

  /**
   * Describes the clipping element(s) or area that overflow will be checked relative to.
   * Please see https://floating-ui.com/docs/detectoverflow#boundary for more information.
   *
   * @default 'clippingAncestors'
   */
  boundary: Boundary

  /**
   * Describes the root boundary that the element will be checked for overflow relative to.
   * Please see https://floating-ui.com/docs/detectoverflow#rootboundary for more information.
   *
   * @default 'viewport'
   */
  rootBoundary: RootBoundary

  /**
   * Describes the virtual padding around the boundary to check for overflow.
   * Please see https://floating-ui.com/docs/detectoverflow#padding for more information.
   *
   * @default 4
   */
  overflowPadding: number

  /**
   * The element that will be used to check for overflow. Please see
   * https://floating-ui.com/docs/detectoverflow#elementcontext for more
   * information.
   *
   * @default 'floating'
   */
  elementContext: ElementContext

  /**
   * Whether to check the alternate elementContext's boundary. Please see
   * https://floating-ui.com/docs/detectoverflow#altboundary for more
   * information.
   *
   * @default false
   */
  altBoundary: boolean
}

/**
 * @internal
 */
export const OverlayPositionerPropsDeclaration =
  /* @__PURE__ */ defineProps<OverlayPositionerProps>({
    strategy: { default: 'absolute', attribute: 'strategy', type: 'string' },
    placement: { default: 'top', attribute: 'placement', type: 'string', reflect: true },
    autoUpdate: { default: true, attribute: false },
    hoist: { default: true, attribute: 'hoist', type: 'boolean' },
    offset: { default: 6, attribute: false },
    flip: { default: true, attribute: false },
    shift: { default: true, attribute: 'shift', type: 'boolean' },
    overlap: { default: false, attribute: 'overlap', type: 'boolean' },
    fitViewport: { default: false, attribute: 'fit-viewport', type: 'boolean' },
    sameWidth: { default: false, attribute: 'same-width', type: 'boolean' },
    sameHeight: { default: false, attribute: 'same-height', type: 'boolean' },
    inline: { default: false, attribute: 'inline', type: 'boolean' },
    hide: { default: false, attribute: 'hide', type: 'boolean' },
    boundary: { default: 'clippingAncestors', attribute: false },
    rootBoundary: {
      default: 'viewport',
      attribute: 'root-boundary',
      type: 'string',
    },
    overflowPadding: {
      default: 4,
      attribute: 'overflow-padding',
      type: 'number',
    },
    elementContext: {
      default: 'floating',
      attribute: 'element-context',
      type: 'string',
    },
    altBoundary: { default: false, attribute: 'alt-boundary', type: 'boolean' },
  })

/**
 * @internal
 */
export function setupOverlayPositioner(
  host: HostElement,
  props: State<OverlayPositionerProps>,
  getStore: () => OverlayStore | undefined,
): void {
  const getIsOpen = computed(() => getStore()?.getIsOpen() ?? false)
  const getIsHidden = computed(() => getStore()?.getIsHidden() ?? false)
  const setIsHidden = (hidden: boolean) => getStore()?.setIsHidden(hidden)
  const getAnchorElement = computed(() => getStore()?.getAnchorElement())
  const getHoist = props.hoist.get
  const getIsVisible = computed(() => getIsOpen() && !getIsHidden())

  const transitionStatus = useTransitionStatus(host, getIsVisible)
  useDisabledMountTransitionStyle(host, transitionStatus)

  useEffect(host, () => {
    const id = useElementId(host)
    getStore()?.setPositionerId(id)
  })

  let popoverDirty = false

  if (FeatureDetection.supportsPopover()) {
    useEffect(host, () => {
      if (getHoist()) {
        popoverDirty = true
        host.popover = 'manual'
        host.showPopover()
      } else if (popoverDirty) {
        host.popover = null
      }
    })
  }

  useDataState(host, getIsVisible)

  let wasOpen = false

  useEffect(host, () => {
    const open = getIsOpen()
    const anchorElement = getAnchorElement()
    if (!open || !anchorElement) {
      wasOpen = false
      return
    }

    // Apply the first position of a (re)opened positioner without CSS
    // transitions: the element still carries a stale `transform` from the last
    // time it was open, and transitioning from it would visibly "fly" the
    // positioner across the screen. Anchor or option changes while open keep
    // transitions, so consumers can animate the positioner between anchors.
    const disableFirstUpdateTransition = !wasOpen
    wasOpen = true

    return updatePlacement(host, anchorElement, {
      disableFirstUpdateTransition,
      strategy: props.strategy.get(),
      placement: props.placement.get(),
      autoUpdate: props.autoUpdate.get(),
      hoist: props.hoist.get(),
      offset: props.offset.get(),
      flip: props.flip.get(),
      shift: props.shift.get(),
      overlap: props.overlap.get(),
      fitViewport: props.fitViewport.get(),
      sameWidth: props.sameWidth.get(),
      sameHeight: props.sameHeight.get(),
      inline: props.inline.get(),
      hide: props.hide.get(),
      boundary: props.boundary.get(),
      rootBoundary: props.rootBoundary.get(),
      overflowPadding: props.overflowPadding.get(),
      elementContext: props.elementContext.get(),
      altBoundary: props.altBoundary.get(),

      setIsHidden,
    })
  })

  // Override the browser default `background-color: canvas` for `[popover]` elements.
  onMount(host, () => {
    host.style.setProperty('background-color', 'transparent')
  })
}
