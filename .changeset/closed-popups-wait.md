---
'@aria-ui/elements': patch
---

A hoisted popover, tooltip, or menu positioner now enters the top layer when it first opens, not when it mounts. This makes closed popups faster to mount. Hoisted popups now stack in the order they first open.
