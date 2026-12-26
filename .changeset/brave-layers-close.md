---
'@aria-ui/elements': minor
---

**Breaking:** popover closes when the user presses Escape, presses outside the popup and the trigger, or moves focus outside them. To keep a popover open, cancel its `openChange` event. Tooltip closes on Escape even when its trigger does not have focus, and a press in a parent menu closes only its open submenu, not the whole menu.
