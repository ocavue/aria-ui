import type { CollectionStore } from './collection-store.ts'

const TYPEAHEAD_TIMEOUT_MS = 500

/**
 * @internal
 */
export interface Typeahead {
  handleKeydown: (event: KeyboardEvent, store: CollectionStore) => boolean
  reset: () => void
}

/**
 * @internal
 */
export function createTypeahead(): Typeahead {
  let buffer = ''
  let timer: ReturnType<typeof setTimeout> | undefined

  const reset = () => {
    buffer = ''
    clearTimeout(timer)
    timer = undefined
  }

  const handleKeydown = (event: KeyboardEvent, store: CollectionStore): boolean => {
    const key = event.key
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return false
    if (key === ' ' && !buffer) return false

    clearTimeout(timer)
    timer = setTimeout(reset, TYPEAHEAD_TIMEOUT_MS)
    buffer += key.toLowerCase()

    const isRepeated = buffer.split('').every((char) => char === buffer[0])
    const prefix = isRepeated ? buffer.charAt(0) : buffer
    const value = store
      .getCollection()
      .findByText(prefix, store.getHighlightedValue(), prefix.length === 1)
    if (value != null) store.setHighlightedValue(value)
    return true
  }

  return { handleKeydown, reset }
}
