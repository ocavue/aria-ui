import { VariableDeclarationKind, type SourceFile } from 'ts-morph'

import {
  addPropsInterface,
  addSourceFileImports,
  addWrapperImports,
  joinStatements,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitSolid(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { componentName, tagName, props, events, eventsTypeName } = wrapper
  const hasProps = props.length > 0
  const hasEvents = events.length > 0

  addSourceFileImports({
    sourceFile,
    wrapper,
    order: 'events-first',
    includeRegister: true,
    includeElementType: true,
  })

  const needsElement = hasProps || hasEvents

  sourceFile.addImportDeclaration({
    moduleSpecifier: '@solidjs/web',
    namedImports: ['dynamic', { name: 'JSX', isTypeOnly: true }],
  })

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'solid-js',
    namedImports: [
      'createComponent',
      ...(needsElement ? ['createEffect', 'createSignal', 'merge', 'omit'] : []),
      { name: 'Component', isTypeOnly: true },
    ],
  })
  addWrapperImports(sourceFile, wrapper.imports)

  addPropsInterface({
    sourceFile,
    wrapper,
    docs: [`Props for the {@link ${componentName}} Solid component.`],
  })

  const bodyLines: string[] = []
  bodyLines.push(`register${componentName}Element()`)

  if (needsElement) {
    const omittedKeys = [
      ...props.map((prop) => prop.name),
      ...events.map((event) => event.handlerName),
    ].map((key) => JSON.stringify(key))

    bodyLines.push('')
    bodyLines.push(
      `const [getElement, setElement] = createSignal<${componentName}Element | null>(null)`,
    )

    const setupStatements = joinStatements(wrapper.setupStatements)
    if (setupStatements.length > 0) {
      bodyLines.push('')
      bodyLines.push(setupStatements)
    }

    if (hasProps) {
      const propAssignEntries = props.map((prop) => {
        const override = prop.valueSuffix
        return override
          ? `${prop.name}: props.${prop.name} ${override}`
          : `${prop.name}: props.${prop.name}`
      })
      bodyLines.push('')
      bodyLines.push('createEffect(')
      bodyLines.push(`  () => [getElement(), { ${propAssignEntries.join(', ')} }] as const,`)
      bodyLines.push('  ([element, elementProps]) => {')
      bodyLines.push('    if (element) Object.assign(element, elementProps)')
      bodyLines.push('  },')
      bodyLines.push(')')
    }

    if (hasEvents) {
      bodyLines.push('')
      bodyLines.push('createEffect(getElement, (element) => {')
      bodyLines.push('  if (!element) return')
      bodyLines.push('')
      bodyLines.push('  const ac = new AbortController()')
      for (const event of events) {
        bodyLines.push(
          `  element.addEventListener('${event.name}', (event: Event) => { props.${event.handlerName}?.(event as ${eventsTypeName}['${event.name}']) }, { signal: ac.signal })`,
        )
      }
      bodyLines.push('  return () => ac.abort()')
      bodyLines.push('})')
    }

    bodyLines.push('')
    bodyLines.push(`return createComponent(`)
    bodyLines.push(`  ${componentName}Tag,`)
    bodyLines.push(
      `  merge(omit(props, ${omittedKeys.join(', ')}), { ref: [props.ref, setElement] }),`,
    )
    bodyLines.push(`)`)
  } else {
    bodyLines.push('')
    bodyLines.push(`return createComponent(${componentName}Tag, props)`)
  }

  const componentInitializer = `(props) => {
${bodyLines.join('\n')}
}`

  sourceFile.addVariableStatement({
    declarationKind: VariableDeclarationKind.Const,
    declarations: [
      {
        name: `${componentName}Tag`,
        initializer: `dynamic(() => '${tagName}', { static: true }) as Component<JSX.HTMLAttributes<${componentName}Element>>`,
      },
    ],
  })

  sourceFile.addVariableStatement({
    isExported: true,
    declarationKind: VariableDeclarationKind.Const,
    docs: [`A Solid component that renders an \`${tagName}\` custom element.`],
    declarations: [
      {
        name: componentName,
        type: `Component<${componentName}Props & JSX.HTMLAttributes<${componentName}Element>>`,
        initializer: componentInitializer,
      },
    ],
  })
}
