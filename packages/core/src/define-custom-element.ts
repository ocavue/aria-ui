import {
  createAttributePropertyNameMap,
  handleAttributeChanged,
  usePropertiesToAttributes,
} from './attribute.ts'
import type { AnyProps, PropDeclaration, PropsDeclaration } from './define-props.ts'
import { HostElement } from './host-element.ts'
import type { Signal } from './signal.ts'
import { createState, type State } from './store.ts'

/**
 * @internal
 */
export type HostElementConstructor<Props extends AnyProps> = new () => HostElement & Props

type SetupFunction<Props extends AnyProps> = (host: HostElement, props: State<Props>) => void

export function defineCustomElement<Props extends AnyProps = object>(
  setup: SetupFunction<Props>,
  props: PropsDeclaration<Props>,
): HostElementConstructor<Props> {
  const attributeNameToPropertyName = createAttributePropertyNameMap(props)
  const observedAttributes = Array.from(attributeNameToPropertyName.keys())
  const hasAttributes = observedAttributes.length > 0

  class CustomElement extends HostElement {
    static observedAttributes = observedAttributes

    readonly _store: State<Props>
    private _isSetup = false

    constructor() {
      super()
      this._store = createState(props)
    }

    override connectedCallback(): void {
      if (!this._isSetup) {
        this._isSetup = true
        setup(this, this._store)
        if (hasAttributes) {
          usePropertiesToAttributes(this, this._store, props)
        }
      }
      super.connectedCallback()
    }

    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
      if (oldValue === newValue) return

      handleAttributeChanged(this._store, props, attributeNameToPropertyName, name, newValue)
    }
  }

  defineGetterSetter(CustomElement, props)

  return CustomElement as HostElementConstructor<AnyProps> as HostElementConstructor<Props>
}

function defineGetterSetter(
  ElementConstructor: new () => { _store: State<any> },
  props: Record<string, PropDeclaration<unknown>>,
) {
  const assignedProps = new WeakMap<object, Set<string>>()

  for (const prop of Object.keys(props)) {
    Object.defineProperty(ElementConstructor.prototype, prop, {
      enumerable: true,
      configurable: false,
      get() {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        return (this._store[prop] as Signal<unknown>).get()
      },
      set(this: { _store: State<any> }, v: unknown) {
        const signal = this._store[prop] as Signal<unknown>
        let assigned = assignedProps.get(this)
        if (v !== undefined) {
          if (!assigned) {
            assigned = new Set()
            assignedProps.set(this, assigned)
          }
          assigned.add(prop)
          signal.set(v)
        } else if (assigned?.delete(prop)) {
          signal.set(props[prop].default)
        }
      },
    })
  }
}
