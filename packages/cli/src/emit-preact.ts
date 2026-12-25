import { VariableDeclarationKind, type SourceFile } from 'ts-morph'

import {
  addPropsInterface,
  addSourceFileImports,
  addWrapperImports,
  buildHtmlAttributesType,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitPreact(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { componentName, tagName, props, events } = wrapper
  const hasProps = props.length > 0
  const hasEvents = events.length > 0

  const preactImports: (string | { name: string; isTypeOnly: true })[] = [
    'createElement',
    { name: 'HTMLAttributes', isTypeOnly: true },
    { name: 'Ref', isTypeOnly: true },
  ]

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'preact',
    namedImports: preactImports,
  })

  const preactCompatImports: (string | { name: string; isTypeOnly: true })[] = [
    'forwardRef',
    { name: 'ForwardRefExoticComponent', isTypeOnly: true },
    { name: 'RefAttributes', isTypeOnly: true },
  ]

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'preact/compat',
    namedImports: preactCompatImports,
  })

  const preactHooksImports: string[] = ['useCallback', 'useRef']
  if (hasProps || hasEvents) {
    preactHooksImports.push('useLayoutEffect')
  }

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'preact/hooks',
    namedImports: preactHooksImports,
  })

  addSourceFileImports({
    sourceFile,
    wrapper,
    order: 'props-first',
    includeRegister: true,
    includeElementType: true,
  })
  addWrapperImports(sourceFile, wrapper.imports)

  const htmlAttributesType = buildHtmlAttributesType(
    `HTMLAttributes<${componentName}Element>`,
    wrapper,
  )

  addPropsInterface({
    sourceFile,
    wrapper,
    docs: [`Props for the {@link ${componentName}} Preact component.`],
  })

  // Same inline pattern as React
  const destructureEntries = [
    ...props.map((p) => `${p.name}: ${p.variableName}`),
    ...events.map((e) => `${e.handlerName}: ${e.variableName}`),
  ]

  const propAssignEntries = props.map((p) => {
    const override = p.valueSuffix
    return override ? `${p.name}: ${p.variableName} ${override}` : `${p.name}: ${p.variableName}`
  })

  const handlersList = events.map((e) => e.variableName)
  const eventNamesList = events.map((e) => JSON.stringify(e.name))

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
  register${componentName}Element()

  const elementRef = useRef<${componentName}Element>(null)${handlersRefDecl}
${setupStatements}
  ${destructureLine}
${propsEffect}${mountEffect}
  const mergedRef = useCallback((element: ${componentName}Element | null) => {
    elementRef.current = element
    if (typeof forwardedRef === 'function') { forwardedRef(element) }
    else if (forwardedRef) { forwardedRef.current = element }
  }, [forwardedRef])

  return createElement('${tagName}', { ...restProps, ref: mergedRef, suppressHydrationWarning: true })
`

  sourceFile.addStatements(`\nfunction ${componentName}Component(
  props: ${componentName}Props,
  forwardedRef: Ref<${componentName}Element>,
) {${functionBody}}`)

  sourceFile.addVariableStatement({
    isExported: true,
    declarationKind: VariableDeclarationKind.Const,
    docs: [`A Preact component that renders an \`${tagName}\` custom element.`],
    declarations: [
      {
        name: componentName,
        type: `ForwardRefExoticComponent<${componentName}Props & ${htmlAttributesType} & RefAttributes<${componentName}Element>>`,
        initializer: `/* @__PURE__ */ forwardRef(${componentName}Component)`,
      },
    ],
  })
}
