---
'@aria-ui/elements': minor
'@aria-ui/utils': patch
---

`<aria-ui-listbox-root>` now supports typeahead: typing a character highlights the next item whose text starts with it. Typeahead is off when `eventTarget` is set.

Menu typeahead now matches the text of an item instead of its `value`, and typing the same character again moves to the next match. Each menu keeps its own typeahead state, so typing in one menu no longer affects another menu.
