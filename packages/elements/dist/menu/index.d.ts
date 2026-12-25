import { SelectEvent } from "../index-cfd4912c.js";
import { MenuItemElement, MenuItemEvents, MenuItemProps, MenuItemPropsDeclaration, MenuPopupElement, MenuPopupProps, MenuPopupPropsDeclaration, MenuPositionerElement, MenuPositionerProps, MenuPositionerPropsDeclaration, MenuRootElement, MenuRootEvents, MenuRootProps, MenuRootPropsDeclaration, MenuSubmenuRootElement, MenuSubmenuRootEvents, MenuSubmenuRootProps, MenuSubmenuRootPropsDeclaration, MenuSubmenuTriggerElement, MenuSubmenuTriggerProps, MenuSubmenuTriggerPropsDeclaration, MenuTriggerElement, MenuTriggerProps, MenuTriggerPropsDeclaration, registerMenuItemElement, registerMenuPopupElement, registerMenuPositionerElement, registerMenuRootElement, registerMenuSubmenuRootElement, registerMenuSubmenuTriggerElement, registerMenuTriggerElement, setupMenuItem, setupMenuPopup, setupMenuPositioner, setupMenuRoot, setupMenuSubmenuRoot, setupMenuSubmenuTrigger, setupMenuTrigger } from "../menu-trigger-5b425fa2.js";
import { Context } from "@aria-ui/core";
import { CollectionStore } from "@aria-ui/utils";
import { OpenChangeCompleteEvent, OpenChangeEvent, OverlayStore } from "../overlay-root-291ee294.js";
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
export { MenuItemElement, type MenuItemEvents, type MenuItemProps, MenuItemPropsDeclaration, MenuPopupElement, type MenuPopupProps, MenuPopupPropsDeclaration, MenuPositionerElement, type MenuPositionerProps, MenuPositionerPropsDeclaration, MenuRootElement, type MenuRootEvents, type MenuRootProps, MenuRootPropsDeclaration, type MenuStore, MenuSubmenuRootElement, type MenuSubmenuRootEvents, type MenuSubmenuRootProps, MenuSubmenuRootPropsDeclaration, MenuSubmenuTriggerElement, type MenuSubmenuTriggerProps, MenuSubmenuTriggerPropsDeclaration, MenuTriggerElement, type MenuTriggerProps, MenuTriggerPropsDeclaration, OpenChangeCompleteEvent, OpenChangeEvent, SelectEvent, registerMenuItemElement, registerMenuPopupElement, registerMenuPositionerElement, registerMenuRootElement, registerMenuSubmenuRootElement, registerMenuSubmenuTriggerElement, registerMenuTriggerElement, setupMenuItem, setupMenuPopup, setupMenuPositioner, setupMenuRoot, setupMenuSubmenuRoot, setupMenuSubmenuTrigger, setupMenuTrigger };
//# sourceMappingURL=index.d.ts.map