---
'@aria-ui/elements': patch
---

`<aria-ui-listbox-item>` now gets an `id` when it has none, so `<aria-ui-listbox-root>` can point `aria-activedescendant` at the highlighted item.
