---
'@aria-ui/elements': minor
---

**Breaking:** remove the `modal` prop from `PopoverRoot`. The prop was declared but had no effect: the popover never trapped focus and never blocked the rest of the page.
