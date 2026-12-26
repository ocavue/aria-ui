# @aria-ui/elements

## 0.3.0

### Minor Changes

- 9251236: **Breaking:** popover closes when the user presses Escape, presses outside the popup and the trigger, or moves focus outside them. To keep a popover open, cancel its `openChange` event. Tooltip closes on Escape even when its trigger does not have focus, and a press in a parent menu closes only its open submenu, not the whole menu.
- 0e9e125: The `modal` prop of `PopoverRoot` now works. While a modal popover is open, the page outside the popup and its trigger is `inert`, and the popup has `aria-modal="true"`.
- 183380b: `<aria-ui-listbox-root>` now supports typeahead: typing a character highlights the next item whose text starts with it. Typeahead is off when `eventTarget` is set.

  Menu typeahead now matches the text of an item instead of its `value`, and typing the same character again moves to the next match. Each menu keeps its own typeahead state, so typing in one menu no longer affects another menu.

- 211e93c: The `loop` prop of `<aria-ui-listbox-root>` now works. Arrow keys stop at the first and last item by default, as the prop always documented. Before, they always wrapped around. Set `loop` to keep the wrapping.
- c4ea5de: `<aria-ui-listbox-item>` has a new `textValue` prop. When it is set, the listbox filter matches it instead of `value`.
- dde1bc3: Menu and popover manage focus.

  - When a menu closes, focus returns to the element that had it before the menu opened, usually the trigger. When a submenu closes, focus returns to the parent menu. Before this change, focus fell to `<body>`.
  - When a popover opens from a press, focus moves to the first tabbable element in the popup, or to the popup itself. When the popover closes, focus returns to the element that had it before. A popover that opens on hover leaves focus where it is.
  - A `MenuPopup` with an `eventTarget` leaves focus where it is when it opens and closes.

  **Breaking:** a popover that opens from a press now takes focus, and its popup has `tabindex="-1"`. A `MenuPopup` with an `eventTarget` no longer takes focus when it opens.

### Patch Changes

- 176e9dd: Pressing ArrowLeft in a submenu closes only that submenu. Before this change, it also closed the parent menu.
- a589257: `setup` now runs when the element first connects, not in the constructor. Elements keep an `id` that is set before they connect.
- b5678c9: `<aria-ui-listbox-item>` now gets an `id` when it has none, so `<aria-ui-listbox-root>` can point `aria-activedescendant` at the highlighted item.
- f18dfcc: A single-select `<aria-ui-listbox-root>` now moves the selection when you select another item. Before, the first selected item stayed selected.
- 6b681a1: Popover, tooltip, and menu positioners now stay next to their anchor on a right-to-left page.
- Updated dependencies [183380b]
- Updated dependencies [a28ff74]
- Updated dependencies [a589257]
- Updated dependencies [211e93c]
- Updated dependencies [f86c2c6]
  - @aria-ui/utils@0.2.0
  - @aria-ui/core@0.3.0

## 0.2.0

### Minor Changes

- 2256a1c: Remove the `openChange` event from menu, submenu, popover, and tooltip triggers. Listen to `openChange` on the root instead.

### Patch Changes

- 2050d18: Menu, submenu, popover, and tooltip roots now emit `openChangeComplete` after the overlay finishes opening or closing, including its animations.
- Updated dependencies [2050d18]
  - @aria-ui/utils@0.1.8

## 0.1.14

### Patch Changes

- 5f6662f: Calling `preventDefault()` on `openChange` now keeps the overlay in its current state.
- c068bae: Menu, submenu, popover, and tooltip triggers now emit `openChange`.

## 0.1.13

### Patch Changes

- 2ec5cf2: `SelectEvent` now carries the selected item's value on its `detail` property.

## 0.1.12

### Patch Changes

- 883a4df: Skip overlay positioning while the anchor is not rendered, and apply the first position of a shown overlay without CSS transitions.
- Updated dependencies [883a4df]
  - @aria-ui/utils@0.1.7

## 0.1.11

### Patch Changes

- d3d1e7c: `defaultItemFilter` now ignores punctuation as well as whitespace, so a query like `#ban` matches an item valued `banana`.

## 0.1.10

### Patch Changes

- Updated dependencies [3fbecb8]
  - @aria-ui/core@0.2.1
  - @aria-ui/utils@0.1.6

## 0.1.9

### Patch Changes

- f453d52: Track hidden state in store so transitions can react.

## 0.1.8

### Patch Changes

- Updated dependencies [f890c39]
  - @aria-ui/core@0.2.0
  - @aria-ui/utils@0.1.5

## 0.1.7

### Patch Changes

- ac62490: Update dependencies.
- Updated dependencies [ac62490]
  - @aria-ui/utils@0.1.4
  - @aria-ui/core@0.1.3

## 0.1.6

### Patch Changes

- c9f0156: Fix listbox auto-highlight not tracking async collection updates, so the first item is highlighted once async search results arrive.
- Updated dependencies [4f60a80]
  - @aria-ui/utils@0.1.3
  - @aria-ui/core@0.1.2

## 0.1.5

### Patch Changes

- d29140d: Avoid highlight flicker between keyboard and mouse interaction.
- Updated dependencies [d29140d]
  - @aria-ui/utils@0.1.2

## 0.1.4

### Patch Changes

- a8e2bd7: Add missing type exports.

## 0.1.3

### Patch Changes

- bcce505: Add `--transform-origin` CSS variable to overlay positioner for scale animations.
- Updated dependencies [bc1ec62]
  - @aria-ui/core@0.1.1
  - @aria-ui/utils@0.1.1

## 0.1.2

### Patch Changes

- 93b710c: Add `data-state="open"` / `data-state="closed"` attribute to positioner elements.

## 0.1.1

### Patch Changes

- 8d91d7f: Fix overlay popup exit animation by ensuring `data-state` is updated before checks for running animations

## 0.1.0

### Minor Changes

- e4e973f: Release v0.1.0.

### Patch Changes

- Updated dependencies [e4e973f]
  - @aria-ui/core@0.1.0
  - @aria-ui/utils@0.1.0
