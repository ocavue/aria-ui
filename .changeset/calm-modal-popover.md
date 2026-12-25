---
'@aria-ui/elements': minor
---

The `modal` prop of `PopoverRoot` now works. While a modal popover is open, Tab keeps focus inside the popup, the rest of the page is `inert`, and the popup has `aria-modal="true"`.
