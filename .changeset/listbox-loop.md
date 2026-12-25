---
'@aria-ui/elements': minor
---

The `loop` prop of `<aria-ui-listbox-root>` now works. Arrow keys stop at the first and last item by default, as the prop always documented. Before, they always wrapped around. Set `loop` to keep the wrapping.
