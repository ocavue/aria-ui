---
'@aria-ui/elements': minor
---

`<aria-ui-listbox-item>` has a new `textValue` prop. The listbox filter and typeahead now match the text of an item (`textValue`, or else its text content) instead of its `value`. An `ItemFilter` function receives the new `text` field. If you used `value` to hold search keywords, move them to `textValue`.
