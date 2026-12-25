import { createContext, createSignal, type Context, type Signal } from '@aria-ui/core'
import { createCollectionStore, type CollectionStore } from '@aria-ui/utils'

export type ItemFilter = (options: {
  /**
   * The value of the item.
   */
  value: string

  /**
   * The text of the item: its `textValue` prop, or else its value. The
   * listbox always passes it.
   */
  text?: string

  /**
   * The query of the listbox.
   */
  query: string
}) => boolean

interface ListboxStore extends CollectionStore {
  selectedValues: Signal<string[]>
  getQuery: () => string
  getFilter: () => ItemFilter | null
  getMultiple: () => boolean
  emitSelectionChange: (values: string[]) => void
}

export function createListboxStore(
  getQuery: () => string,
  getFilter: () => ItemFilter | null,
  getMultiple: () => boolean,
  emitSelectionChange: (values: string[]) => void,
): ListboxStore {
  const selectedValues = createSignal<string[]>([])

  return {
    ...createCollectionStore(),
    selectedValues,
    getQuery,
    getFilter,
    getMultiple,
    emitSelectionChange,
  }
}

export const ListboxStoreContext: Context<ListboxStore> =
  createContext<ListboxStore>('ListboxStoreContext')
