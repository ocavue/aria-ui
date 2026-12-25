export interface WidgetItemProps {
  /**
   * The value of the item.
   *
   * @default ""
   */
  value: string
  /**
   * Whether the item is disabled.
   *
   * @default false
   */
  disabled: boolean
}

export function setupWidgetItem(): void {}

export function registerWidgetItemElement(): void {}

export class WidgetItemElement {}
