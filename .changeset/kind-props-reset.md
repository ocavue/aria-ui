---
'@aria-ui/core': patch
---

Assigning `undefined` to a property now restores its default value, if a value was assigned to that property before. This is what a framework wrapper does when a prop is removed.
