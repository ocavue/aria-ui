export class ItemSelectEvent extends Event {
  /**
   * The value of the selected item.
   */
  readonly detail: string

  constructor(value: string = '') {
    super('itemSelect', { bubbles: false })
    this.detail = value
  }
}

declare global {
  interface HTMLElementEventMap {
    itemSelect: ItemSelectEvent
  }
}
