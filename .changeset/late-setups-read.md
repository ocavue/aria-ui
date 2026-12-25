---
'@aria-ui/core': minor
'@aria-ui/elements': patch
---

`setup` now runs when the element first connects, not in the constructor. Elements keep an `id` that is set before they connect.
