---
'@aria-ui/core': patch
---

A context consumer now reads the correct value after it moves in the document. The value is `undefined` when the new position has no provider. A consumer that moves inside its provider keeps the value of that provider, not the value of an outer provider.
