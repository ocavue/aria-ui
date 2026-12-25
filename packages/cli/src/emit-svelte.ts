import { VariableDeclarationKind, type SourceFile } from 'ts-morph'

import {
  addPropsInterface,
  addSourceFileImports,
  GENERATED_COMMENT,
  indentBlock,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitSvelte(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { componentName, kebabName, tagName } = wrapper

  sourceFile.addImportDeclaration({
    moduleSpecifier: `./${kebabName}.gen.svelte`,
    defaultImport: `${componentName}Component`,
  })

  addSourceFileImports({
    sourceFile,
    wrapper,
    order: 'events-first',
    includeRegister: false,
    includeElementType: true,
  })

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'svelte',
    isTypeOnly: true,
    namedImports: ['Component', 'Snippet'],
  })

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'svelte/elements',
    isTypeOnly: true,
    namedImports: ['HTMLAttributes'],
  })

  addPropsInterface({
    sourceFile,
    wrapper,
    docs: [`Props for the {@link ${componentName}} Svelte component.`],
    includeChildren: true,
  })

  const svelteComponentType = `Component<${componentName}Props & HTMLAttributes<${componentName}Element>>`

  sourceFile.addVariableStatement({
    isExported: true,
    declarationKind: VariableDeclarationKind.Const,
    docs: [`A Svelte component that renders an \`${tagName}\` custom element.`],
    declarations: [
      {
        name: componentName,
        type: svelteComponentType,
        initializer: `${componentName}Component as ${svelteComponentType}`,
      },
    ],
  })
}

export function emitSvelteComponent(wrapper: WrapperIR): string {
  const { componentName, tagName, importSource } = wrapper
  const propBindings = wrapper.props
  const eventBindings = wrapper.events
  const destructureEntries = [
    ...propBindings.map((binding) => `${binding.name}: ${binding.variableName}`),
    ...eventBindings.map((binding) => `${binding.handlerName}: ${binding.variableName}`),
    'children = undefined',
    '...restProps',
  ]
  const destructureProps = `  let { ${destructureEntries.join(', ')} } = $props()`
  const extensionImports = wrapper.imports.map(
    (item) => `  import { ${item.namedImports.join(', ')} } from '${item.moduleSpecifier}'`,
  )
  const scriptStatements = wrapper.setupStatements.map((statement) => {
    return indentBlock(statement, 2)
  })

  const hasProps = propBindings.length > 0
  const hasEvents = eventBindings.length > 0
  const needsElement = hasProps || hasEvents

  const propsEffectLines: string[] = []
  if (needsElement) {
    propsEffectLines.push('  $effect(() => {')
    propsEffectLines.push('    if (!element) return')

    if (hasProps) {
      const entries = propBindings.map((b) => {
        const override = b.valueSuffix
        return override
          ? `${b.name}: ${b.variableName} ${override}`
          : `${b.name}: ${b.variableName}`
      })
      propsEffectLines.push('')
      propsEffectLines.push(`    Object.assign(element, { ${entries.join(', ')} })`)
    }

    if (hasEvents) {
      propsEffectLines.push('')
      propsEffectLines.push('    handlers.length = 0')
      for (const binding of eventBindings) {
        propsEffectLines.push(`    handlers.push(${binding.variableName})`)
      }
    }

    propsEffectLines.push('  })')
  }

  const eventEffectLines: string[] = []
  if (hasEvents) {
    const eventNames = eventBindings.map((b) => JSON.stringify(b.name))
    eventEffectLines.push('  $effect(() => {')
    eventEffectLines.push('    if (!element) return')
    eventEffectLines.push('')
    eventEffectLines.push('    const ac = new AbortController()')
    eventEffectLines.push(
      `    for (const [index, eventName] of [${eventNames.join(', ')}].entries()) {`,
    )
    eventEffectLines.push(
      '      element.addEventListener(eventName, (event) => handlers[index]?.(event), { signal: ac.signal })',
    )
    eventEffectLines.push('    }')
    eventEffectLines.push('    return () => ac.abort()')
    eventEffectLines.push('  })')
  }

  // Build script block
  const scriptLines: string[] = [
    `<script lang="ts">`,
    `  ${GENERATED_COMMENT}`,
    `  import { register${componentName}Element } from '${importSource}'`,
  ]

  if (needsElement) {
    scriptLines.push(`  import type { ${componentName}Element } from '${importSource}'`)
  }

  scriptLines.push(...extensionImports, `  register${componentName}Element()`, '', destructureProps)

  if (needsElement) {
    scriptLines.push(`  let element: ${componentName}Element | undefined`)
  }
  if (hasEvents) {
    scriptLines.push('  const handlers: EventListener[] = []')
  }

  if (scriptStatements.length > 0) {
    scriptLines.push('', ...scriptStatements)
  }

  if (propsEffectLines.length > 0) {
    scriptLines.push('', ...propsEffectLines)
  }
  if (eventEffectLines.length > 0) {
    scriptLines.push('', ...eventEffectLines)
  }

  scriptLines.push('</script>')

  // Build template
  const bindThis = needsElement ? ' bind:this={element}' : ''
  const openingTag = `<${tagName} {...restProps}${bindThis}`

  return `${scriptLines.join('\n')}

${openingTag}>{@render children?.()}</${tagName}>
`
}
