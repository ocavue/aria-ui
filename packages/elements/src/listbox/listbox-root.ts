import type { HostElement } from '@aria-ui/core'
import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  useEffect,
  type State,
} from '@aria-ui/core'
import {
  handleCollectionNavigation,
  useAriaActivedescendant,
  useAriaDisabled,
  useAriaMultiselectable,
  useAriaOrientation,
  useEventListener,
} from '@aria-ui/utils'

import { createListboxStore, ListboxStoreContext, type ItemFilter } from './listbox-store.ts'

export type { ItemFilter }

/**
 * A case-insensitive substring filter that ignores whitespace and punctuation,
 * so a query like `#ban` still matches an item valued `banana`.
 */
export const defaultItemFilter: ItemFilter = ({ value, query }) => {
  const normalizedQuery = normalizeFilterText(query)
  if (!normalizedQuery) {
    return true
  }

  return normalizeFilterText(value).includes(normalizedQuery)
}

// Lowercase and drop everything that is not a letter or number, keeping letters
// from every script (e.g. CJK and accented characters).
function normalizeFilterText(text: string): string {
  return text.toLowerCase().replaceAll(/[^\p{L}\p{N}]/gu, '')
}

export interface ListboxRootProps {
  /**
   * The selected value. When {@link multiple} is false, it is a string, or the
   * empty string if no option is selected. When {@link multiple} is true, it
   * is an array of strings.
   *
   * @default ''
   */
  value: string | string[]

  /**
   * Whether multiple selection is enabled.
   *
   * @default false
   */
  multiple: boolean

  /**
   * Whether the component should ignore user interaction.
   *
   * @default false
   */
  disabled: boolean

  /**
   * The orientation of the listbox, affects which arrow keys are used for
   * navigation.
   *
   * @default "vertical"
   */
  orientation: 'vertical' | 'horizontal'

  /**
   * Whether keyboard navigation wraps from last to first and vice versa.
   *
   * @default false
   */
  loop: boolean

  /**
   * Whether the listbox should automatically highlight the first item when
   * the listbox is mounted or when the query changes.
   *
   * @default false
   */
  autoHighlight: boolean

  /**
   * The query string to filter the listbox items.
   *
   * @default ""
   */
  query: string

  /**
   * The filter function to determine if an item should be shown in the
   * listbox. By default, a simple case-insensitive substring match is used.
   * You can provide a custom filter function to match against a more complex
   * pattern. You can also pass `null` to disable filtering and allow all items
   * to be shown.
   *
   * @default defaultItemFilter
   */
  filter: ItemFilter | null

  /**
   * By default, the Listbox element will listen for keydown events. You can
   * pass a different element to listen for keydown events.
   *
   * @default null
   */
  eventTarget: HTMLElement | EventTarget | null
}

/**
 * @internal
 */
export const ListboxRootPropsDeclaration = defineProps<ListboxRootProps>({
  value: { default: '', attribute: 'value', type: 'string' },
  multiple: { default: false, attribute: 'multiple', type: 'boolean' },
  disabled: { default: false, attribute: 'disabled', type: 'boolean', reflect: true },
  orientation: {
    default: 'vertical',
    attribute: 'orientation',
    type: 'string',
  },
  loop: { default: false, attribute: 'loop', type: 'boolean' },
  autoHighlight: { default: false, attribute: 'auto-highlight', type: 'boolean' },
  query: { default: '', attribute: 'query', type: 'string' },
  filter: { default: defaultItemFilter, attribute: false },
  eventTarget: { default: null, attribute: false },
})

export class ValueChangeEvent<Value extends string | string[] = string | string[]> extends Event {
  /**
   * The newly selected value. It is an array of strings when multiple
   * selection is enabled, and a string otherwise.
   */
  readonly detail: Value

  constructor(value: Value) {
    super('valueChange', { bubbles: true, cancelable: true })
    this.detail = value
  }
}

declare global {
  interface HTMLElementEventMap {
    valueChange: ValueChangeEvent
  }
}

export interface ListboxRootEvents {
  /**
   * Emitted when the selected value changes.
   */
  valueChange: ValueChangeEvent
}

/**
 * @internal
 */
export function setupListboxRoot(host: HostElement, props: State<ListboxRootProps>) {
  const { disabled, multiple, query, filter, orientation, autoHighlight, value } = props

  onMount(host, () => {
    host.role = 'listbox'
    // Include the listbox in the page tab sequence. DOM focus stays on the
    // listbox container while `aria-activedescendant` tracks the highlighted
    // option (see `useAriaActivedescendant` below).
    //
    // Per WAI-ARIA APG Listbox pattern:
    //   tabindex="0" — "Includes the listbox in the page tab sequence."
    //   aria-activedescendant — "DOM focus remains on the listbox element."
    // https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-scrollable/
    host.tabIndex = 0
  })

  const emitSelectionChange = (selectionValues: string[]) => {
    if (disabled.get()) return

    const nextValue = multiple.get() ? selectionValues : (selectionValues[0] ?? '')
    const event = new ValueChangeEvent(nextValue)
    host.dispatchEvent(event)
    if (event.defaultPrevented) return
    value.set(nextValue)
  }

  const store = createListboxStore(query.get, filter.get, multiple.get, emitSelectionChange)
  ListboxStoreContext.provide(host, store)

  useEffect(host, () => {
    const v = value.get()
    const selectedValues = Array.isArray(v) ? v : v ? [v] : []
    store.selectedValues.set(multiple.get() ? selectedValues : selectedValues.slice(0, 1))
  })

  useAriaMultiselectable(host, multiple.get)
  useAriaOrientation(host, orientation.get)
  useAriaDisabled(host, disabled.get)
  useAriaActivedescendant(host, () => {
    const highlightedValue = store.getHighlightedValue()
    if (highlightedValue == null) return
    const element = store.getCollection().getElement(highlightedValue)
    return element?.id
  })

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.isComposing || event.defaultPrevented) return
    if (disabled.get()) return

    if (
      handleCollectionNavigation(
        event,
        store.getCollection(),
        store.getHighlightedValue,
        store.setHighlightedValue,
        orientation.get(),
      )
    ) {
      updateScroll()
      return
    }

    switch (event.key) {
      case ' ':
      case 'Enter': {
        const currentValue = store.getHighlightedValue()
        if (currentValue == null) return
        const currentItem = store.getCollection().getElement(currentValue)
        if (currentItem == null) return
        event.preventDefault()
        currentItem.click()
      }
    }
  }

  useEffect(host, () => {
    const abortController = new AbortController()
    const target: HTMLElement | EventTarget = props.eventTarget.get() || host

    target.addEventListener('keydown', handleKeydown as EventListener, {
      signal: abortController.signal,
    })
    return () => {
      abortController.abort()
    }
  })

  useEventListener(host, 'focus', () => {
    if (store.getHighlightedValue() != null) return
    const collection = store.getCollection()
    if (collection.size() === 0) return
    const selectedValues = store.selectedValues.get()
    const firstSelected = selectedValues.find((v) => collection.getElement(v) != null)
    store.setHighlightedValue(firstSelected ?? collection.first())
  })

  useEffect(host, () => {
    // Clear the highlighted value whenever the listbox becomes `disabled`.
    if (disabled.get()) {
      store.setHighlightedValue(undefined)
    }
  })

  // Highlight the first item on mount and whenever the query changes
  useEffect(host, () => {
    // Auto-highlight the first item on mount and whenever the query changes,
    // so the user can press Enter immediately to select it.
    if (!autoHighlight.get() || disabled.get()) return
    query.get()
    const firstValue = store.getCollection().first()
    if (firstValue == null) return
    store.setHighlightedValue(firstValue)
    // Use `queueMicrotask` to untrack the current reactive scope
    queueMicrotask(updateScroll)
  })

  const updateScroll = () => {
    const highlightedValue = store.getHighlightedValue()
    if (highlightedValue == null) return
    const element = store.getCollection().getElement(highlightedValue)
    if (!element) return
    element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
}

/**
 * `<aria-ui-listbox-root>` custom element.
 *
 * Properties: {@link ListboxRootProps}
 *
 * Events: {@link ListboxRootEvents}
 */
export class ListboxRootElement extends defineCustomElement(
  setupListboxRoot,
  ListboxRootPropsDeclaration,
) {}

/**
 * @internal
 */
export function registerListboxRootElement(): void {
  registerCustomElement('aria-ui-listbox-root', ListboxRootElement)
}
