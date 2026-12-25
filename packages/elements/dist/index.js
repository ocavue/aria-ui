import { ListboxEmptyElement, ListboxItemElement, ListboxRootElement, registerListboxEmptyElement, registerListboxItemElement, registerListboxRootElement } from "./listbox-root-de1f360a.js";
import { MenuItemElement, MenuPopupElement, MenuPositionerElement, MenuRootElement, MenuSubmenuRootElement, MenuSubmenuTriggerElement, MenuTriggerElement, registerMenuItemElement, registerMenuPopupElement, registerMenuPositionerElement, registerMenuRootElement, registerMenuSubmenuRootElement, registerMenuSubmenuTriggerElement, registerMenuTriggerElement } from "./menu-trigger-b6c3933f.js";
import { PopoverPopupElement, PopoverPositionerElement, PopoverRootElement, PopoverTriggerElement, registerPopoverPopupElement, registerPopoverPositionerElement, registerPopoverRootElement, registerPopoverTriggerElement } from "./popover-trigger-e79bc1e5.js";
import { TooltipPopupElement, TooltipPositionerElement, TooltipRootElement, TooltipTriggerElement, registerTooltipPopupElement, registerTooltipPositionerElement, registerTooltipRootElement, registerTooltipTriggerElement } from "./tooltip-trigger-5966f5c4.js";
// src/index.ts
/**
* Register all custom elements:
*
* - 'aria-ui-listbox-root'
* - 'aria-ui-listbox-item'
* - 'aria-ui-listbox-empty'
* - 'aria-ui-popover-popup'
* - 'aria-ui-popover-positioner'
* - 'aria-ui-popover-root'
* - 'aria-ui-popover-trigger'
* - 'aria-ui-tooltip-popup'
* - 'aria-ui-tooltip-positioner'
* - 'aria-ui-tooltip-root'
* - 'aria-ui-tooltip-trigger'
*/
function registerElements() {
	if (typeof window === "undefined") return;
	registerListboxRootElement();
	registerListboxItemElement();
	registerListboxEmptyElement();
	registerMenuRootElement();
	registerMenuTriggerElement();
	registerMenuPopupElement();
	registerMenuPositionerElement();
	registerMenuItemElement();
	registerMenuSubmenuRootElement();
	registerMenuSubmenuTriggerElement();
	registerPopoverRootElement();
	registerPopoverTriggerElement();
	registerPopoverPopupElement();
	registerPopoverPositionerElement();
	registerTooltipRootElement();
	registerTooltipTriggerElement();
	registerTooltipPopupElement();
	registerTooltipPositionerElement();
}
export { ListboxEmptyElement, ListboxItemElement, ListboxRootElement, MenuItemElement, MenuPopupElement, MenuPositionerElement, MenuRootElement, MenuSubmenuRootElement, MenuSubmenuTriggerElement, MenuTriggerElement, PopoverPopupElement, PopoverPositionerElement, PopoverRootElement, PopoverTriggerElement, TooltipPopupElement, TooltipPositionerElement, TooltipRootElement, TooltipTriggerElement, registerElements, registerListboxEmptyElement, registerListboxItemElement, registerListboxRootElement, registerMenuItemElement, registerMenuPopupElement, registerMenuPositionerElement, registerMenuRootElement, registerMenuSubmenuRootElement, registerMenuSubmenuTriggerElement, registerMenuTriggerElement, registerPopoverPopupElement, registerPopoverPositionerElement, registerPopoverRootElement, registerPopoverTriggerElement, registerTooltipPopupElement, registerTooltipPositionerElement, registerTooltipRootElement, registerTooltipTriggerElement };

//# sourceMappingURL=index.js.map