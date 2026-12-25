import { VariableDeclarationKind, type SourceFile } from 'ts-morph'

import {
  addPropsInterface,
  addSourceFileImports,
  addWrapperImports,
  indentBlock,
  joinStatements,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitVue(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { componentName, tagName, props, events } = wrapper
  const hasProps = props.length > 0
  const hasEvents = events.length > 0

  const needsReactiveSetup = hasProps || hasEvents

  const vueImports: (string | { name: string; isTypeOnly: true })[] = [
    'defineComponent',
    'h',
    { name: 'DefineSetupFnComponent', isTypeOnly: true },
    { name: 'HTMLAttributes', isTypeOnly: true },
  ]
  if (needsReactiveSetup) {
    vueImports.push('shallowRef', 'computed', 'watchEffect')
  }

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'vue',
    namedImports: vueImports,
  })

  addSourceFileImports({
    sourceFile,
    wrapper,
    order: 'events-first',
    includeRegister: true,
    includeElementType: false,
  })
  addWrapperImports(sourceFile, wrapper.imports)

  addPropsInterface({
    sourceFile,
    wrapper,
    docs: [`Props for the {@link ${componentName}} Vue component.`],
  })

  const propBindings = props
  const eventBindings = events

  // Props option: simple array of prop/event handler names
  const allDeclaredNames = [
    ...propBindings.map((b) => JSON.stringify(b.name)),
    ...eventBindings.map((b) => JSON.stringify(b.handlerName)),
  ]
  const propsOption = allDeclaredNames.length > 0 ? `[${allDeclaredNames.join(', ')}]` : '[]'

  // Build component body
  const bodyLines: string[] = []
  bodyLines.push(`  register${componentName}Element()`)

  if (needsReactiveSetup) {
    bodyLines.push('')
    bodyLines.push('  const elementRef = shallowRef<HTMLElement | null>(null)')

    // Extension setup statements
    const setupStatements = joinStatements(wrapper.setupStatements)
    if (setupStatements.length > 0) {
      bodyLines.push('')
      bodyLines.push(indentBlock(setupStatements, 2))
    }

    // Computed splittedProps
    const destructureEntries = [
      ...propBindings.map((b) => `${b.name}: ${b.variableName}`),
      ...eventBindings.map((b) => `${b.handlerName}: ${b.variableName}`),
    ]
    const allVariables = [
      ...propBindings.map((b) => b.variableName),
      ...eventBindings.map((b) => b.variableName),
    ]

    bodyLines.push('')
    bodyLines.push(`  const splittedProps = computed(() => {`)
    bodyLines.push(`    const { ${destructureEntries.join(', ')}, ...restProps } = props`)
    bodyLines.push(`    return [`)
    bodyLines.push(`      [${allVariables.join(', ')}],`)
    bodyLines.push(`      restProps,`)
    bodyLines.push(`    ] as const`)
    bodyLines.push(`  })`)

    if (hasEvents) {
      bodyLines.push('')
      bodyLines.push('  const handlers: Array<((event: any) => void) | undefined> = []')
    }

    // First watchEffect: props + handlers
    bodyLines.push('')
    bodyLines.push('  watchEffect(() => {')
    bodyLines.push('    const element = elementRef.value')
    bodyLines.push('    if (!element) return')
    bodyLines.push('')
    bodyLines.push(`    const [${allVariables.join(', ')}] = splittedProps.value[0]`)

    if (hasProps) {
      const propAssignEntries = propBindings.map((b) => {
        const override = b.valueSuffix
        return override
          ? `${b.name}: ${b.variableName} ${override}`
          : `${b.name}: ${b.variableName}`
      })
      bodyLines.push('')
      bodyLines.push(`    Object.assign(element, { ${propAssignEntries.join(', ')} })`)
    }

    if (hasEvents) {
      bodyLines.push('')
      bodyLines.push('    handlers.length = 0')
      for (const binding of eventBindings) {
        bodyLines.push(`    handlers.push(${binding.variableName})`)
      }
    }

    bodyLines.push('  })')

    // Second watchEffect: event listeners
    if (hasEvents) {
      const eventNames = eventBindings.map((b) => JSON.stringify(b.name))

      bodyLines.push('')
      bodyLines.push('  watchEffect(() => {')
      bodyLines.push('    const element = elementRef.value')
      bodyLines.push('    if (!element) return')
      bodyLines.push('')
      bodyLines.push('    const ac = new AbortController()')
      bodyLines.push(`    for (const [index, eventName] of [${eventNames.join(', ')}].entries()) {`)
      bodyLines.push('      element.addEventListener(')
      bodyLines.push('        eventName, ')
      bodyLines.push('        (event: Event) => { handlers[index]?.(event) }, ')
      bodyLines.push('        { signal: ac.signal },')
      bodyLines.push('      )')
      bodyLines.push('    }')
      bodyLines.push('    return () => ac.abort()')
      bodyLines.push('  })')
    }

    // Return render function
    bodyLines.push('')
    bodyLines.push('  return () => {')
    bodyLines.push('    const restProps = splittedProps.value[1]')
    bodyLines.push(
      `    return h('${tagName}', { ...restProps, ref: elementRef }, slots.default?.())`,
    )
    bodyLines.push('  }')
  } else {
    // No props or events: simple passthrough
    bodyLines.push('')
    bodyLines.push('  return () => {')
    bodyLines.push(`    return h('${tagName}', props, slots.default?.())`)
    bodyLines.push('  }')
  }

  const componentInitializer = `/* @__PURE__ */ defineComponent<${componentName}Props & HTMLAttributes>(
(props, { slots }) => {
${bodyLines.join('\n')}
},
{ props: ${propsOption} },
)`

  sourceFile.addVariableStatement({
    isExported: true,
    declarationKind: VariableDeclarationKind.Const,
    docs: [`A Vue component that renders an \`${tagName}\` custom element.`],
    declarations: [
      {
        name: componentName,
        type: `DefineSetupFnComponent<${componentName}Props & HTMLAttributes>`,
        initializer: componentInitializer,
      },
    ],
  })
}
