/**
 * @internal
 */
export type AnyProps = Record<string, any>

/**
 * Declare a property.
 */
export interface PropDeclaration<T> {
  /**
   * The default value of the property. It must not be `undefined`. Use `null` if you want to indicate that the default value is empty.
   */
  default: T

  /**
   * The attribute name associated with the property, or `false` to not associate an attribute.
   */
  attribute: string | false

  /**
   * Whether a change of the property is written back to the attribute. This is not used when `attribute` is `false`. The default value is `false`.
   */
  reflect?: boolean

  /**
   * How the property is converted to and from an attribute string. This is not used when `attribute` is `false`. The default value is `"json"`.
   */
  type?: 'boolean' | 'string' | 'number' | 'json'
}

/**
 * Declare a set of properties.
 */
export type PropsDeclaration<Props extends AnyProps> = Readonly<{
  [K in keyof Props]: PropDeclaration<Props[K]>
}>

/**
 * Define a set of properties.
 */
export function defineProps<Props extends AnyProps>(
  props: PropsDeclaration<Props>,
): PropsDeclaration<Props> {
  return Object.freeze(props)
}

/**
 * Declare the properties that an element adds to, or changes from, another set of properties.
 */
export type PropsExtension<ParentProps extends AnyProps, Props extends ParentProps> = Readonly<
  {
    [K in Exclude<keyof Props, keyof ParentProps>]: PropDeclaration<Props[K]>
  } & {
    [K in keyof ParentProps]?: Partial<PropDeclaration<Props[K]>>
  }
>

/**
 * Define a set of properties based on another set of properties. A property that exists in the parent set only needs the fields that are different.
 */
export function extendProps<ParentProps extends AnyProps, Props extends ParentProps>(
  parent: PropsDeclaration<ParentProps>,
  props: PropsExtension<ParentProps, Props>,
): PropsDeclaration<Props> {
  const result: Record<string, PropDeclaration<unknown>> = { ...parent }
  for (const [name, declaration] of Object.entries<Partial<PropDeclaration<unknown>>>(props)) {
    result[name] = { ...result[name], ...declaration }
  }
  return Object.freeze(result) as PropsDeclaration<AnyProps> as PropsDeclaration<Props>
}
