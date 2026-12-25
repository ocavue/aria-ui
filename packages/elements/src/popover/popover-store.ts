import { createContext } from '@aria-ui/core'

import type { OverlayStore } from '../overlay/overlay-store.ts'

export interface PopoverStore extends OverlayStore {
  getIsModal(): boolean
  getIsOpenedByHover(): boolean
  setIsOpenedByHover(value: boolean): void
}

/**
 * @internal
 */
export const PopoverStoreContext = createContext<PopoverStore>('PopoverStoreContext')
