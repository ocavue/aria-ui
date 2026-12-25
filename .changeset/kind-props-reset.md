---
'@aria-ui/core': patch
---

Assigning `undefined` to a property now restores its default value, if a value was assigned to that property before. A framework wrapper assigns `undefined` when a prop is removed, so removing a prop from a wrapper component now restores the default.
