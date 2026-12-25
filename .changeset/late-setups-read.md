---
'@aria-ui/core': minor
'@aria-ui/elements': patch
---

`defineCustomElement` runs `setup` when the element connects for the first time, not in the constructor. `setup` can now read the `id`, attributes, and properties that are set between `document.createElement()` and the insertion into the document.

Elements keep an `id` that is set before they connect. Before this change, the `id` was replaced with a generated one.
