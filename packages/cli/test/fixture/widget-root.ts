import type { OpenChangeEvent, ValueChangeEvent } from './events.ts'

interface BaseProps {
  /**
   * Whether the widget is open.
   *
   * @default false
   */
  open: boolean
  /**
   * Whether the widget is disabled.
   *
   * @default false
   */
  disabled: boolean
  /**
   * An internal prop.
   */
  internal: string
}

export interface WidgetRootProps extends Omit<BaseProps, 'internal'> {
  /**
   * The selected value.
   *
   * @default ""
   */
  value: string
  /**
   * Whether the widget is hidden.
   *
   * @default false
   */
  hidden: boolean
}

export interface WidgetRootEvents {
  /**
   * Emitted when the selected value changes.
   */
  valueChange: ValueChangeEvent
  /**
   * Emitted when the widget opens or closes.
   */
  openChange: OpenChangeEvent
  /**
   * Emitted when an item is selected.
   */
  select: Event
}

export function setupWidgetRoot(): void {}

export function registerWidgetRootElement(): void {}

export class WidgetRootElement {}
