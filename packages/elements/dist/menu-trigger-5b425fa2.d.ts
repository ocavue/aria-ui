import { SelectEvent } from "./index-cfd4912c.js";
import { OpenChangeCompleteEvent, OpenChangeEvent, OverlayPositionerProps, OverlayRootProps } from "./overlay-root-291ee294.js";
import { HostElement, State } from "@aria-ui/core";
import { Placement } from "@floating-ui/dom";
export interface MenuItemProps {
  /**
   * The unique value for this menu item.
   *
   * @default ""
   */
  value: string;
  /**
   * Whether this menu item is disabled.
   *
   * @default false
   */
  disabled: boolean;
  /**
   * Whether to close the menu when the item is pressed.
   *
   * @default true
   */
  closeOnSelect: boolean;
}
/**
 * @internal
 */
export declare const MenuItemPropsDeclaration: Readonly<{
  value: import("@aria-ui/core").PropDeclaration<string>;
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
  closeOnSelect: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
export interface MenuItemEvents {
  /**
   * Emitted when the the item is selected.
   */
  select: SelectEvent;
}
/**
 * @internal
 */
export declare function setupMenuItem(host: HostElement, props: State<MenuItemProps>): void;
declare const MenuItemElement_base: import("@aria-ui/core").HostElementConstructor<MenuItemProps>;
/**
 * `<aria-ui-menu-item>` custom element.
 *
 * Properties: {@link MenuItemProps}
 *
 * Events: {@link MenuItemEvents}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-highlighted` | Present when the item is the currently highlighted option |
 */
export declare class MenuItemElement extends MenuItemElement_base {}
/**
 * @internal
 */
export declare function registerMenuItemElement(): void;
export interface MenuPopupProps {
  /**
   * By default, the MenuPopup element will listen for keydown events.
   * You can pass a different element to listen for keydown events.
   *
   * @default null
   */
  eventTarget: HTMLElement | EventTarget | null;
}
/**
 * @internal
 */
export declare const MenuPopupPropsDeclaration: Readonly<{
  eventTarget: import("@aria-ui/core").PropDeclaration<EventTarget | HTMLElement | null>;
}>;
/**
 * @internal
 */
export declare function setupMenuPopup(host: HostElement, props: State<MenuPopupProps>): void;
declare const MenuPopupElement_base: import("@aria-ui/core").HostElementConstructor<MenuPopupProps>;
/**
 * `<aria-ui-menu-popup>` custom element.
 *
 * Properties: {@link MenuPopupProps}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-state` | `"open"` when the menu is visible, `"closed"` otherwise |
 */
export declare class MenuPopupElement extends MenuPopupElement_base {}
/**
 * @internal
 */
export declare function registerMenuPopupElement(): void;
export interface MenuPositionerProps extends Omit<OverlayPositionerProps, 'placement'> {
  /**
   * The initial placement of the floating element
   *
   * @default "bottom-start"
   */
  placement: Placement;
}
/**
 * @internal
 */
export declare const MenuPositionerPropsDeclaration: Readonly<{
  placement: import("@aria-ui/core").PropDeclaration<Placement>;
  strategy: import("@aria-ui/core").PropDeclaration<"absolute" | "fixed">;
  autoUpdate: import("@aria-ui/core").PropDeclaration<boolean | import("@floating-ui/dom").AutoUpdateOptions>;
  hoist: import("@aria-ui/core").PropDeclaration<boolean>;
  offset: import("@aria-ui/core").PropDeclaration<import("@floating-ui/dom").OffsetOptions>;
  flip: import("@aria-ui/core").PropDeclaration<boolean | Placement[]>;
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
export declare function setupMenuPositioner(host: HostElement, props: State<MenuPositionerProps>): void;
declare const MenuPositionerElement_base: import("@aria-ui/core").HostElementConstructor<MenuPositionerProps>;
/**
 * `<aria-ui-menu-positioner>` custom element.
 *
 * Properties: {@link MenuPositionerProps}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-state` | `"open"` when the menu is visible, `"closed"` otherwise |
 * | `data-side` | The side of the anchor element the positioner is on |
 * | `data-align` | The alignment of the positioner relative to the anchor element |
 *
 * CSS variables:
 *
 * | Variable | Description |
 * | --- | --- |
 * | `--transform-origin` | The coordinates that this element is anchored to. Useful for scale animations. |
 */
export declare class MenuPositionerElement extends MenuPositionerElement_base {}
/**
 * @internal
 */
export declare function registerMenuPositionerElement(): void;
export interface MenuRootProps extends OverlayRootProps {}
/**
 * @internal
 */
export declare const MenuRootPropsDeclaration: Readonly<{
  defaultOpen: import("@aria-ui/core").PropDeclaration<boolean>;
  open: import("@aria-ui/core").PropDeclaration<boolean | null>;
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
export interface MenuRootEvents {
  /**
   * Emitted when the menu is opened or closed.
   */
  openChange: OpenChangeEvent;
  /**
   * Emitted after the menu finishes opening or closing, including its animations.
   */
  openChangeComplete: OpenChangeCompleteEvent;
}
/**
 * @internal
 */
export declare function setupMenuRoot(host: HostElement, props: State<MenuRootProps>): void;
declare const MenuRootElement_base: import("@aria-ui/core").HostElementConstructor<MenuRootProps>;
/**
 * `<aria-ui-menu-root>` custom element.
 *
 * Properties: {@link MenuRootProps}
 *
 * Events: {@link MenuRootEvents}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-menu-root` | Always present on the element |
 */
export declare class MenuRootElement extends MenuRootElement_base {}
/**
 * @internal
 */
export declare function registerMenuRootElement(): void;
export interface MenuSubmenuRootProps extends OverlayRootProps {}
/**
 * @internal
 */
export declare const MenuSubmenuRootPropsDeclaration: Readonly<{
  defaultOpen: import("@aria-ui/core").PropDeclaration<boolean>;
  open: import("@aria-ui/core").PropDeclaration<boolean | null>;
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
export interface MenuSubmenuRootEvents {
  /**
   * Emitted when the submenu is opened or closed.
   */
  openChange: OpenChangeEvent;
  /**
   * Emitted after the submenu finishes opening or closing, including its animations.
   */
  openChangeComplete: OpenChangeCompleteEvent;
}
/**
 * @internal
 */
export declare function setupMenuSubmenuRoot(host: HostElement, props: State<MenuSubmenuRootProps>): void;
declare const MenuSubmenuRootElement_base: import("@aria-ui/core").HostElementConstructor<MenuSubmenuRootProps>;
/**
 * `<aria-ui-menu-submenu-root>` custom element.
 *
 * Properties: {@link MenuSubmenuRootProps}
 *
 * Events: {@link MenuSubmenuRootEvents}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-menu-submenu-root` | Always present on the element |
 */
export declare class MenuSubmenuRootElement extends MenuSubmenuRootElement_base {}
/**
 * @internal
 */
export declare function registerMenuSubmenuRootElement(): void;
export interface MenuSubmenuTriggerProps {
  /**
   * The unique value for this submenu trigger in the parent menu.
   *
   * @default ""
   */
  value: string;
  /**
   * Whether this submenu trigger is disabled.
   *
   * @default false
   */
  disabled: boolean;
}
/**
 * @internal
 */
export declare const MenuSubmenuTriggerPropsDeclaration: Readonly<{
  value: import("@aria-ui/core").PropDeclaration<string>;
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
/**
 * @internal
 */
export declare function setupMenuSubmenuTrigger(host: HostElement, props: State<MenuSubmenuTriggerProps>): void;
declare const MenuSubmenuTriggerElement_base: import("@aria-ui/core").HostElementConstructor<MenuSubmenuTriggerProps>;
/**
 * `<aria-ui-menu-submenu-trigger>` custom element.
 *
 * Properties: {@link MenuSubmenuTriggerProps}
 *
 * Data attributes:
 *
 * | Attribute | Description |
 * | --- | --- |
 * | `data-highlighted` | Present when the item is the currently highlighted option |
 */
export declare class MenuSubmenuTriggerElement extends MenuSubmenuTriggerElement_base {}
/**
 * @internal
 */
export declare function registerMenuSubmenuTriggerElement(): void;
export interface MenuTriggerProps {
  /**
   * Whether the component should ignore user interaction.
   *
   * @default false
   */
  disabled: boolean;
}
/**
 * @internal
 */
export declare const MenuTriggerPropsDeclaration: Readonly<{
  disabled: import("@aria-ui/core").PropDeclaration<boolean>;
}>;
/**
 * @internal
 */
export declare function setupMenuTrigger(host: HostElement, props: State<MenuTriggerProps>): void;
declare const MenuTriggerElement_base: import("@aria-ui/core").HostElementConstructor<MenuTriggerProps>;
/**
 * `<aria-ui-menu-trigger>` custom element.
 *
 * Properties: {@link MenuTriggerProps}
 */
export declare class MenuTriggerElement extends MenuTriggerElement_base {}
/**
 * @internal
 */
export declare function registerMenuTriggerElement(): void;
export {};
//# sourceMappingURL=menu-trigger-5b425fa2.d.ts.map