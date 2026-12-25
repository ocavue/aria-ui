import { computed } from "alien-signals";
import { HTMLElement as HTMLElement$1 } from "server-dom-shim";
/**
 * @internal
 */
type AnyProps = Record<string, any>;
/**
 * Declare a property.
 */
interface PropDeclaration<T> {
  /**
   * The default value of the property. It must not be `undefined`. Use `null` if you want to indicate that the default value is empty.
   */
  default: T;
  /**
   * The attribute name associated with the property, or `false` to not associate an attribute.
   */
  attribute: string | false;
  /**
   * How the property is converted to and from an attribute string. This is not used when `attribute` is `false`. The default value is `"json"`.
   */
  type?: 'boolean' | 'string' | 'number' | 'json';
}
/**
 * Declare a set of properties.
 */
type PropsDeclaration<Props extends AnyProps> = Readonly<{ [K in keyof Props]: PropDeclaration<Props[K]>; }>;
/**
 * Define a set of properties.
 */
export declare function defineProps<Props extends AnyProps>(props: PropsDeclaration<Props>): PropsDeclaration<Props>;
interface ReactiveControllerHost {
  addController(controller: ReactiveController): void;
  removeController(controller: ReactiveController): void;
}
interface ReactiveController {
  hostConnected?(): void;
  hostDisconnected?(): void;
}
export declare class HostElement extends HTMLElement$1 implements ReactiveControllerHost {
  private _controllers;
  private _connected;
  addController(controller: ReactiveController): void;
  removeController(controller: ReactiveController): void;
  connectedCallback(): void;
  disconnectedCallback(): void;
}
/**
 * A reactive signal.
 */
interface Signal<T> {
  get: () => T;
  set: (value: T) => void;
}
/**
 * Create a reactive signal.
 *
 * @internal
 */
export declare function createSignal<T>(initialValue: T): Signal<T>;
/**
 * A state is simply a collection of signals.
 */
type State<Props extends AnyProps> = { [Key in keyof Props]: Signal<Props[Key]>; };
/**
 * @internal
 */
export declare function createState<Props extends AnyProps>(propsDeclaration: PropsDeclaration<Props>): State<Props>;
/**
 * @internal
 */
export declare function usePropertiesToAttributes(element: HostElement, store: State<AnyProps>, declarations: PropsDeclaration<AnyProps>): void;
/**
 * @internal
 */
export declare function handleAttributeChanged(store: State<AnyProps>, declarations: PropsDeclaration<AnyProps>, attributeNameToPropertyName: Map<string, string>, attributeName: string, attributeValue: string | null | undefined): void;
/**
 * @internal
 */
export declare function createAttributePropertyNameMap(declarations: PropsDeclaration<AnyProps>): Map<string, string>;
type ContextCallback<T> = (value: T) => void;
declare class ContextRequestEvent<T> extends Event {
  readonly key: string | symbol;
  readonly callback: ContextCallback<T>;
  constructor(key: string | symbol, callback: ContextCallback<T>);
}
declare class ContextProviderEvent extends Event {
  readonly key: string | symbol;
  constructor(key: string | symbol);
}
declare global {
  interface HTMLElementEventMap {
    'aria-ui:context-request': ContextRequestEvent<unknown>;
    'aria-ui:context-provider': ContextProviderEvent;
  }
}
/**
 * A context is a way to provide and consume signals in a HTML tree.
 *
 * @group Contexts
 */
interface Context<T> {
  /**
   * Provides a signal to all children of the element.
   */
  provide(element: HTMLElement, value: T): void;
  /**
   * Receives the signal from a parent element.
   */
  consume(element: HTMLElement): () => T | undefined;
}
/**
 * Creates a new context.
 *
 * @param key The key to use for the context.
 *
 * @group Contexts
 */
export declare function createContext<T>(key: string | symbol): Context<T>;
/**
 * @internal
 */
type HostElementConstructor<Props extends AnyProps> = new () => HostElement & Props;
type SetupFunction<Props extends AnyProps> = (host: HostElement, props: State<Props>) => void;
export declare function defineCustomElement<Props extends AnyProps = object>(setup: SetupFunction<Props>, props: PropsDeclaration<Props>): HostElementConstructor<Props>;
export declare function onMount(host: HostElement, callback: () => VoidFunction | void): VoidFunction;
/**
 * Adds the given custom element to the custom element registry.
 */
export declare function registerCustomElement(name: string, constructor: CustomElementConstructor): void;
export declare function useEffect(host: HostElement, callback: () => VoidFunction | void): VoidFunction;
export { type AnyProps, type Context, type HostElementConstructor, type PropDeclaration, type PropsDeclaration, type Signal, type State, computed };
//# sourceMappingURL=index.d.ts.map