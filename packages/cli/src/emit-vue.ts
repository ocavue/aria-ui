import type { SourceFile } from 'ts-morph'

import {
  addComponentExport,
  addPropsInterface,
  addSourceFileImports,
  addWrapperImports,
  getDestructureEntries,
  getEventNames,
  getPropAssignments,
  indentBlock,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitVue(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { propsTypeName, tagName, props, events } = wrapper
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
  addWrapperImports(sourceFile, wrapper)

  addPropsInterface(sourceFile, wrapper, 'Vue', false)

  // Props option: simple array of prop/event handler names
  const allDeclaredNames = [
    ...props.map((prop) => JSON.stringify(prop.name)),
    ...events.map((event) => JSON.stringify(event.handlerName)),
  ]
  const propsOption = `[${allDeclaredNames.join(', ')}]`

  // Build component body
  const bodyLines: string[] = []
  bodyLines.push(`  ${wrapper.registerFunctionName}()`)

  if (needsReactiveSetup) {
    bodyLines.push('')
    bodyLines.push('  const elementRef = shallowRef<HTMLElement | null>(null)')

    // Extension setup statements
    const setupStatements = wrapper.setupStatements.join('\n\n')
    if (setupStatements.length > 0) {
      bodyLines.push('')
      bodyLines.push(indentBlock(setupStatements, 2))
    }

    // Computed splittedProps
    const destructureEntries = getDestructureEntries(wrapper)
    const allVariables = [
      ...props.map((prop) => prop.variableName),
      ...events.map((event) => event.variableName),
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
      const propAssignEntries = getPropAssignments(wrapper, (prop) => prop.variableName)
      bodyLines.push('')
      bodyLines.push(`    Object.assign(element, { ${propAssignEntries.join(', ')} })`)
    }

    if (hasEvents) {
      bodyLines.push('')
      bodyLines.push('    handlers.length = 0')
      for (const event of events) {
        bodyLines.push(`    handlers.push(${event.variableName})`)
      }
    }

    bodyLines.push('  })')

    // Second watchEffect: event listeners
    if (hasEvents) {
      const eventNames = getEventNames(wrapper)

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

  const componentInitializer = `/* @__PURE__ */ defineComponent<${propsTypeName} & HTMLAttributes>(
(props, { slots }) => {
${bodyLines.join('\n')}
},
{ props: ${propsOption} },
)`

  addComponentExport(
    sourceFile,
    wrapper,
    'Vue',
    `DefineSetupFnComponent<${propsTypeName} & HTMLAttributes>`,
    componentInitializer,
  )
}
