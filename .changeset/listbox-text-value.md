---
'@aria-ui/elements': minor
'@aria-ui/utils': patch
---

`<aria-ui-listbox-item>` has a new `textValue` prop. When it is set, the listbox filter and typeahead match it instead of the `value` (filter) or the text content (typeahead) of the item. An `ItemFilter` function receives the new `text` field: the `textValue` of the item, or else its `value`. Items without `textValue` are filtered as before.
