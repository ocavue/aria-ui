import { createContext, type Context, type HostElement } from '@aria-ui/core'
import { createCollectionStore, type CollectionStore } from '@aria-ui/utils'
import { noop } from '@ocavue/utils'

import type { OverlayStore } from '../overlay/overlay-store.ts'

/**
 * @internal
 */
export interface MenuStore extends CollectionStore {
  overlayStore: OverlayStore
  getParentStore(): MenuStore | undefined
}

/**
 * @internal
 */
export function createMenuStore(
  host: HostElement,
  overlayStore: OverlayStore,
  getParentStore?: () => MenuStore | undefined,
): MenuStore {
  return {
    ...createCollectionStore(host),
    overlayStore,
    getParentStore: getParentStore || noop,
  }
}

/**
 * @internal
 */
export const MenuStoreContext: Context<MenuStore> = createContext<MenuStore>('MenuStoreContext')

/**
 * @internal
 */
export function closeMenuTree(store: MenuStore): void {
  store.overlayStore.requestOpenChange(false)
  const parentStore = store.getParentStore()
  if (parentStore) {
    closeMenuTree(parentStore)
  }
}
