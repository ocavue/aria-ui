import { OpenChangeCompleteEvent, OpenChangeEvent, OverlayPositionerProps, OverlayRootProps } from "./overlay-root-291ee294.js";
import { OverlayPopupProps } from "./overlay-popup-97752fe9.js";
import { HostElement, State } from "@aria-ui/core";
export interface PopoverPopupProps extends OverlayPopupProps {}
/**
 * @internal
 */
export declare const PopoverPopupPropsDeclaration: Readonly<{}>;
/**
 * @internal
 */
export declare function setupPopoverPopup(host: HostElement, _props: State<PopoverPopupProps>): void;
declare const PopoverPopupElement_base: import("@aria-ui/core").HostElementConstructor<PopoverPopupProps>;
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
export declare class PopoverPopupElement extends PopoverPopupElement_base {}
/**
 * @internal
 */
export declare function registerPopoverPopupElement(): void;
export interface PopoverPositionerProps extends OverlayPositionerProps {}
/**
 * @internal
 */
export declare const PopoverPositionerPropsDeclaration: Readonly<{
  strategy: import("@aria-ui/core").PropDeclaration<"absolute" | "fixed">;
  placement: import("@aria-ui/core").PropDeclaration<import("@floating-ui/dom").Placement>;
  autoUpdate: import("@aria-ui/core").PropDeclaration<boolean | import("@floating-ui/dom").AutoUpdateOptions>;
  hoist: import("@aria-ui/core").PropDeclaration<boolean>;
  offset: import("@aria-ui/core").PropDeclaration<import("@floating-ui/dom").OffsetOptions>;
  flip: import("@aria-ui/core").PropDeclaration<boolean | import("@floating-ui/dom").Placement[]>;
  shift: import("@aria-ui/core").PropDeclaration<boolean>;
  overlap: import("@aria-ui/core").PropDeclaration<boolean>;
  fitViewport: import("@aria-ui/core").PropDeclaration<boolean>;
  sameWidth: import("@aria-ui/core").PropDeclaration<boolean>;
  sameHeight: import("@aria-ui/core").PropDeclaration<boolean>;
  inline: import("@aria-ui/core").PropDeclaration<boolean>;
  hide: import("@aria-ui/core").PropDeclaration<boolean>;
  boundary: import("@aria-ui/core").PropDeclaration<import("@floating-ui/dom").Boundary>;
  rootBoundary: import("@aria-ui/core").PropDeclaration<import("@floating-ui/dom").RootBoundary>;
  overflowPadding: import("@aria-ui/core").PropDeclaration<number>;
  elementContext: import("@aria-ui/core").PropDeclaration<import("@floating-ui/dom").ElementContext>;
  altBoundary: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
/**
 * @internal
 */
export declare function setupPopoverPositioner(host: HostElement, props: State<PopoverPositionerProps>): void;
declare const PopoverPositionerElement_base: import("@aria-ui/core").HostElementConstructor<PopoverPositionerProps>;
/**
 * `<aria-ui-popover-positioner>` custom element.
 *
 * Properties: {@link PopoverPositionerProps}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-state` | `"open"` when the popover is visible, `"closed"` otherwise |
 * | `data-side` | The side of the anchor element the positioner is on |
 * | `data-align` | The alignment of the positioner relative to the anchor element |
 *
 * CSS variables:
 *
 * | Variable | Description |
 * | --- | --- |
 * | `--transform-origin` | The coordinates that this element is anchored to. Useful for scale animations. |
 */
export declare class PopoverPositionerElement extends PopoverPositionerElement_base {}
/**
 * @internal
 */
export declare function registerPopoverPositionerElement(): void;
export interface PopoverRootProps extends OverlayRootProps {
  /**
   * Whether the popover should be modal.
   * When true, the popover will trap focus and prevent interaction with the rest of the page.
   *
   * @default false
   */
  modal: boolean;
}
/**
 * @internal
 */
export declare const PopoverRootPropsDeclaration: Readonly<{
  modal: import("@aria-ui/core").PropDeclaration<boolean>;
  defaultOpen: import("@aria-ui/core").PropDeclaration<boolean>;
  open: import("@aria-ui/core").PropDeclaration<boolean | null>;
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
export interface PopoverRootEvents {
  /**
   * Emitted when the popover is opened or closed.
   */
  openChange: OpenChangeEvent;
  /**
   * Emitted after the popover finishes opening or closing, including its animations.
   */
  openChangeComplete: OpenChangeCompleteEvent;
}
/**
 * @internal
 */
export declare function setupPopoverRoot(host: HostElement, props: State<PopoverRootProps>): void;
declare const PopoverRootElement_base: import("@aria-ui/core").HostElementConstructor<PopoverRootProps>;
/**
 * `<aria-ui-popover-root>` custom element.
 *
 * Properties: {@link PopoverRootProps}
 *
 * Events: {@link PopoverRootEvents}
 */
export declare class PopoverRootElement extends PopoverRootElement_base {}
/**
 * @internal
 */
export declare function registerPopoverRootElement(): void;
export interface PopoverTriggerProps {
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled: boolean;
  /**
   * Whether the popover should also open when the trigger is hovered.
   * @default false
   */
  openOnHover: boolean;
  /**
   * The delay in milliseconds before opening the popover when hovering.
   * Only applies when `openOnHover` is true.
   * @default 300
   */
  delay: number;
  /**
   * The delay in milliseconds before closing the popover when hover ends.
   * Only applies when `openOnHover` is true.
   * @default 0
   */
  closeDelay: number;
}
/**
 * @internal
 */
export declare const PopoverTriggerPropsDeclaration: Readonly<{
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
  openOnHover: import("@aria-ui/core").PropDeclaration<boolean>;
  delay: import("@aria-ui/core").PropDeclaration<number>;
  closeDelay: import("@aria-ui/core").PropDeclaration<number>;
}>;
/**
 * @internal
 */
export declare function setupPopoverTrigger(host: HostElement, props: State<PopoverTriggerProps>): void;
declare const PopoverTriggerElement_base: import("@aria-ui/core").HostElementConstructor<PopoverTriggerProps>;
/**
 * `<aria-ui-popover-trigger>` custom element.
 *
 * Properties: {@link PopoverTriggerProps}
 */
export declare class PopoverTriggerElement extends PopoverTriggerElement_base {}
/**
 * @internal
 */
export declare function registerPopoverTriggerElement(): void;
export {};
//# sourceMappingURL=popover-trigger-92d94e9f.d.ts.map