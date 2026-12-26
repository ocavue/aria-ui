# @aria-ui/core

## 0.3.0

### Minor Changes

- a589257: `setup` now runs when the element first connects, not in the constructor. Elements keep an `id` that is set before they connect.

### Patch Changes

- a28ff74: Assigning `undefined` to a property now restores its default value, if a value was assigned to that property before. A framework wrapper assigns `undefined` when a prop is removed, so removing a prop from a wrapper component now restores the default.
- f86c2c6: A context consumer now reads the correct value after it moves in the document.

## 0.2.1

### Patch Changes

- 3fbecb8: Use the built-in effect cleanup functions from `alien-signals`.

## 0.2.0

### Minor Changes

- f890c39: Remove the deprecated `useEventListener` export from `@aria-ui/core`. Import it from `@aria-ui/utils` instead.

## 0.1.3

### Patch Changes

- ac62490: Update dependencies.

## 0.1.2

### Patch Changes

- 4f60a80: Move `useEventListener` to `@aria-ui/utils`. The export from `@aria-ui/core` is now deprecated and will be removed in a future release; import it from `@aria-ui/utils` instead.

## 0.1.1

### Patch Changes

- bc1ec62: Set default attribute type to json.

## 0.1.0

### Minor Changes

- e4e973f: Release v0.1.0.
