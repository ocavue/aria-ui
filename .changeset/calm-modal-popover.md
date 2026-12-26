---
'@aria-ui/elements': minor
---

The `modal` prop of `PopoverRoot` now works. While a modal popover is open, the rest of the page is `inert`, and the popup has `aria-modal="true"`.

A popover that a press opened now stays open when the pointer leaves a trigger that has `openOnHover`.
