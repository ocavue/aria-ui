---
'@aria-ui/elements': minor
---

Popover closes when the user presses Escape, presses outside the popup and the trigger, or moves focus outside them. To keep a popover open, cancel its `openChange` event.

Tooltip closes on Escape even when its trigger does not have focus.

When several menus, popovers, and tooltips are open, Escape closes only the one that opened last. A press in a parent menu closes its open submenu and keeps the parent menu open.

`@aria-ui/elements` no longer depends on `@zag-js/dismissable` and `@zag-js/dom-query`.
