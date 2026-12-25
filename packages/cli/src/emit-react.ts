import { VariableDeclarationKind, type SourceFile } from 'ts-morph'

import {
  addPropsInterface,
  addSourceFileImports,
  addWrapperImports,
  buildHtmlAttributesType,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitReact(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { componentName, tagName, props, events } = wrapper
  const hasProps = props.length > 0
  const hasEvents = events.length > 0

  const reactImports: (string | { name: string; isTypeOnly: true })[] = [
    'createElement',
    'forwardRef',
    'useCallback',
    'useRef',
    { name: 'ForwardedRef', isTypeOnly: true },
    { name: 'ForwardRefExoticComponent', isTypeOnly: true },
    { name: 'HTMLAttributes', isTypeOnly: true },
    { name: 'RefAttributes', isTypeOnly: true },
  ]
  if (hasProps || hasEvents) {
    reactImports.push('useLayoutEffect')
  }

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'react',
    namedImports: reactImports,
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
    docs: [`Props for the {@link ${componentName}} React component.`],
  })

  // Build destructure entries
  const destructureEntries = [
    ...props.map((p) => `${p.name}: ${p.variableName}`),
    ...events.map((e) => `${e.handlerName}: ${e.variableName}`),
  ]

  // Build Object.assign entries with possible overrides from extensions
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
  forwardedRef: ForwardedRef<${componentName}Element>,
) {${functionBody}}`)

  sourceFile.addVariableStatement({
    isExported: true,
    declarationKind: VariableDeclarationKind.Const,
    docs: [`A React component that renders an \`${tagName}\` custom element.`],
    declarations: [
      {
        name: componentName,
        type: `ForwardRefExoticComponent<${componentName}Props & ${htmlAttributesType} & RefAttributes<${componentName}Element>>`,
        initializer: `/* @__PURE__ */ forwardRef(${componentName}Component)`,
      },
    ],
  })
}
