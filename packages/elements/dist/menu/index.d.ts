import { t as SelectEvent } from "../index-BGvzXBYK.js";
import { A as MenuPopupPropsDeclaration, C as MenuPositionerElement, D as setupMenuPositioner, E as registerMenuPositionerElement, F as MenuItemProps, I as MenuItemPropsDeclaration, L as registerMenuItemElement, M as setupMenuPopup, N as MenuItemElement, O as MenuPopupElement, P as MenuItemEvents, R as setupMenuItem, S as setupMenuRoot, T as MenuPositionerPropsDeclaration, _ as MenuRootElement, a as setupMenuTrigger, b as MenuRootPropsDeclaration, c as MenuSubmenuTriggerPropsDeclaration, d as MenuSubmenuRootElement, f as MenuSubmenuRootEvents, g as setupMenuSubmenuRoot, h as registerMenuSubmenuRootElement, i as registerMenuTriggerElement, j as registerMenuPopupElement, k as MenuPopupProps, l as registerMenuSubmenuTriggerElement, m as MenuSubmenuRootPropsDeclaration, n as MenuTriggerProps, o as MenuSubmenuTriggerElement, p as MenuSubmenuRootProps, r as MenuTriggerPropsDeclaration, s as MenuSubmenuTriggerProps, t as MenuTriggerElement, u as setupMenuSubmenuTrigger, v as MenuRootEvents, w as MenuPositionerProps, x as registerMenuRootElement, y as MenuRootProps } from "../menu-trigger-BSVcKyoi.js";
import { l as OpenChangeEvent, s as OverlayStore, u as OpenChangeCompleteEvent } from "../overlay-root-CuJoYUCf.js";
import { Context } from "@aria-ui/core";
import { CollectionStore } from "@aria-ui/utils";
//#region src/menu/menu-store.d.ts
/**
 * @internal
 */
interface MenuStore extends CollectionStore {
  overlayStore: OverlayStore;
  getParentStore(): MenuStore | undefined;
}
/**
 * @internal
 */
export declare function createMenuStore(overlayStore: OverlayStore, getParentStore?: () => MenuStore | undefined): MenuStore;
/**
 * @internal
 */
export declare const MenuStoreContext: Context<MenuStore>;
/**
 * @internal
 */
export declare function closeMenuTree(store: MenuStore): void;
//#endregion
export { MenuItemElement, type MenuItemEvents, type MenuItemProps, MenuItemPropsDeclaration, MenuPopupElement, type MenuPopupProps, MenuPopupPropsDeclaration, MenuPositionerElement, type MenuPositionerProps, MenuPositionerPropsDeclaration, MenuRootElement, type MenuRootEvents, type MenuRootProps, MenuRootPropsDeclaration, type MenuStore, MenuSubmenuRootElement, type MenuSubmenuRootEvents, type MenuSubmenuRootProps, MenuSubmenuRootPropsDeclaration, MenuSubmenuTriggerElement, type MenuSubmenuTriggerProps, MenuSubmenuTriggerPropsDeclaration, MenuTriggerElement, type MenuTriggerProps, MenuTriggerPropsDeclaration, OpenChangeCompleteEvent, OpenChangeEvent, SelectEvent, registerMenuItemElement, registerMenuPopupElement, registerMenuPositionerElement, registerMenuRootElement, registerMenuSubmenuRootElement, registerMenuSubmenuTriggerElement, registerMenuTriggerElement, setupMenuItem, setupMenuPopup, setupMenuPositioner, setupMenuRoot, setupMenuSubmenuRoot, setupMenuSubmenuTrigger, setupMenuTrigger };
//# sourceMappingURL=index.d.ts.map