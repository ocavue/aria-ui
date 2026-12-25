---
'@aria-ui/elements': minor
---

`<aria-ui-listbox-item>` and `<aria-ui-menu-item>` now emit `itemSelect` instead of `select`, and `SelectEvent` is renamed to `ItemSelectEvent`. The old name was also the name of the native `select` event, which a text field inside an item emits when its text is selected.
