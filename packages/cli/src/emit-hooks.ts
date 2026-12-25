import type { SourceFile } from 'ts-morph'

import {
  addComponentExport,
  addPropsInterface,
  addSourceFileImports,
  addWrapperImports,
  buildHtmlAttributesType,
  getDestructureEntries,
  getEventNames,
  getPropAssignments,
} from './emit-shared'
import type { WrapperIR } from './ir'

/**
 * Adds a `forwardRef` component built on hooks. The caller adds the framework
 * imports.
 */
export function addHooksComponent(
  sourceFile: SourceFile,
  wrapper: WrapperIR,
  frameworkName: string,
  forwardedRefTypeName: string,
): void {
  const { componentName, elementTypeName, propsTypeName, tagName, props, events } = wrapper
  const hasProps = props.length > 0
  const hasEvents = events.length > 0

  addSourceFileImports({
    sourceFile,
    wrapper,
    order: 'props-first',
    includeRegister: true,
    includeElementType: true,
  })
  addWrapperImports(sourceFile, wrapper)

  const htmlAttributesType = buildHtmlAttributesType(`HTMLAttributes<${elementTypeName}>`, wrapper)

  addPropsInterface(sourceFile, wrapper, frameworkName, false)

  const destructureEntries = getDestructureEntries(wrapper)
  const propAssignEntries = getPropAssignments(wrapper, (prop) => prop.variableName)
  const handlersList = events.map((event) => event.variableName)
  const eventNamesList = getEventNames(wrapper)

  const setupStatements =
    wrapper.setupStatements.length > 0 ? `\n  ${wrapper.setupStatements.join('\n  ')}\n` : ''

  const handlersRefDecl = hasEvents
    ? `\n  const handlersRef = useRef<Array<((event: Event) => void) | undefined>>([])`
    : ''

  const handlersRefUpdate = hasEvents
    ? `\n    handlersRef.current = [${handlersList.join(', ')}] as Array<((event: Event) => void) | undefined>`
    : ''

  let mountEffect = ''
  if (hasEvents) {
    mountEffect = `
  useLayoutEffect(() => {
    const element = elementRef.current
    if (!element) return
    const ac = new AbortController()
    for (const [index, eventName] of [${eventNamesList.join(', ')}].entries()) {
      element.addEventListener(eventName, (event: Event) => { handlersRef.current[index]?.(event) }, { signal: ac.signal })
    }
    return () => ac.abort()
  }, [])
`
  }

  const destructureLine =
    destructureEntries.length > 0
      ? `const { ${destructureEntries.join(', ')}, ...restProps } = props`
      : `const { ...restProps } = props`

  let propsEffect = ''
  if (hasProps || hasEvents) {
    const assignLine = hasProps
      ? `\n    Object.assign(element, { ${propAssignEntries.join(', ')} })`
      : ''
    propsEffect = `
  useLayoutEffect(() => {
    const element = elementRef.current as Record<string, unknown> | null
    if (!element) return${assignLine}${handlersRefUpdate}
  })
`
  }

  const functionBody = `
  ${wrapper.registerFunctionName}()

  const elementRef = useRef<${elementTypeName}>(null)${handlersRefDecl}
${setupStatements}
  ${destructureLine}
${propsEffect}${mountEffect}
  const mergedRef = useCallback((element: ${elementTypeName} | null) => {
    elementRef.current = element
    if (typeof forwardedRef === 'function') { forwardedRef(element) }
    else if (forwardedRef) { forwardedRef.current = element }
  }, [forwardedRef])

  return createElement('${tagName}', { ...restProps, ref: mergedRef, suppressHydrationWarning: true })
`

  sourceFile.addStatements(`\nfunction ${componentName}Component(
  props: ${propsTypeName},
  forwardedRef: ${forwardedRefTypeName}<${elementTypeName}>,
) {${functionBody}}`)

  addComponentExport(
    sourceFile,
    wrapper,
    frameworkName,
    `ForwardRefExoticComponent<${propsTypeName} & ${htmlAttributesType} & RefAttributes<${elementTypeName}>>`,
    `/* @__PURE__ */ forwardRef(${componentName}Component)`,
  )
}
