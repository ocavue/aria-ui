---
'@aria-ui/core': patch
---

Assigning `undefined` to a property that holds an assigned value now restores its default value. This is what a framework wrapper does when a prop is removed.
