# @aria-ui/utils

## 0.2.0

### Minor Changes

- 211e93c: The `loop` prop of `<aria-ui-listbox-root>` now works. Arrow keys stop at the first and last item by default, as the prop always documented. Before, they always wrapped around. Set `loop` to keep the wrapping.

### Patch Changes

- 183380b: `<aria-ui-listbox-root>` now supports typeahead: typing a character highlights the next item whose text starts with it. Typeahead is off when `eventTarget` is set.

  Menu typeahead now matches the text of an item instead of its `value`, and typing the same character again moves to the next match. Each menu keeps its own typeahead state, so typing in one menu no longer affects another menu.

- Updated dependencies [a28ff74]
- Updated dependencies [a589257]
- Updated dependencies [f86c2c6]
  - @aria-ui/core@0.3.0

## 0.1.8

### Patch Changes

- 2050d18: Menu, submenu, popover, and tooltip roots now emit `openChangeComplete` after the overlay finishes opening or closing, including its animations.

## 0.1.7

### Patch Changes

- 883a4df: Skip overlay positioning while the anchor is not rendered, and apply the first position of a shown overlay without CSS transitions.

## 0.1.6

### Patch Changes

- Updated dependencies [3fbecb8]
  - @aria-ui/core@0.2.1

## 0.1.5

### Patch Changes

- Updated dependencies [f890c39]
  - @aria-ui/core@0.2.0

## 0.1.4

### Patch Changes

- ac62490: Update dependencies.
- Updated dependencies [ac62490]
  - @aria-ui/core@0.1.3

## 0.1.3

### Patch Changes

- 4f60a80: Move `useEventListener` to `@aria-ui/utils`. The export from `@aria-ui/core` is now deprecated and will be removed in a future release; import it from `@aria-ui/utils` instead.
- Updated dependencies [4f60a80]
  - @aria-ui/core@0.1.2

## 0.1.2

### Patch Changes

- d29140d: Avoid highlight flicker between keyboard and mouse interaction.

## 0.1.1

### Patch Changes

- Updated dependencies [bc1ec62]
  - @aria-ui/core@0.1.1

## 0.1.0

### Minor Changes

- e4e973f: Release v0.1.0.

### Patch Changes

- Updated dependencies [e4e973f]
  - @aria-ui/core@0.1.0
