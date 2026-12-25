---
'@aria-ui/elements': minor
---

Menu and popover manage focus.

- When a menu closes, focus returns to the element that had it before the menu opened, usually the trigger. When a submenu closes, focus returns to the parent menu. Before this change, focus fell to `<body>`.
- When a popover opens from a press, focus moves to the first tabbable element in the popup, or to the popup itself. When the popover closes, focus returns to the element that had it before. A popover that opens on hover leaves focus where it is.
- A `MenuPopup` with an `eventTarget` leaves focus where it is when it opens and closes.

**Breaking:** a popover that opens from a press now takes focus, and its popup has `tabindex="-1"`. A `MenuPopup` with an `eventTarget` no longer takes focus when it opens.
