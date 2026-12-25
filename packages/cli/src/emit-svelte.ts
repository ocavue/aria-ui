import type { SourceFile } from 'ts-morph'

import {
  addComponentExport,
  addPropsInterface,
  addSourceFileImports,
  GENERATED_COMMENT,
  getDestructureEntries,
  getEventNames,
  getPropAssignments,
  indentBlock,
} from './emit-shared'
import type { WrapperIR } from './ir'

export function emitSvelte(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const { componentName, kebabName, elementTypeName, propsTypeName } = wrapper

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

  addPropsInterface(sourceFile, wrapper, 'Svelte', true)

  const svelteComponentType = `Component<${propsTypeName} & HTMLAttributes<${elementTypeName}>>`

  addComponentExport(
    sourceFile,
    wrapper,
    'Svelte',
    svelteComponentType,
    `${componentName}Component as ${svelteComponentType}`,
  )
}

export function emitSvelteComponent(wrapper: WrapperIR): string {
  const { elementTypeName, registerFunctionName, tagName, importSource, events } = wrapper
  const destructureEntries = [
    ...getDestructureEntries(wrapper),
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

  const hasProps = wrapper.props.length > 0
  const hasEvents = events.length > 0
  const needsElement = hasProps || hasEvents

  const propsEffectLines: string[] = []
  if (needsElement) {
    propsEffectLines.push('  $effect(() => {')
    propsEffectLines.push('    if (!element) return')

    if (hasProps) {
      const entries = getPropAssignments(wrapper, (prop) => prop.variableName)
      propsEffectLines.push('')
      propsEffectLines.push(`    Object.assign(element, { ${entries.join(', ')} })`)
    }

    if (hasEvents) {
      propsEffectLines.push('')
      propsEffectLines.push('    handlers.length = 0')
      for (const event of events) {
        propsEffectLines.push(`    handlers.push(${event.variableName})`)
      }
    }

    propsEffectLines.push('  })')
  }

  const eventEffectLines: string[] = []
  if (hasEvents) {
    const eventNames = getEventNames(wrapper)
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
    `  import { ${registerFunctionName} } from '${importSource}'`,
  ]

  if (needsElement) {
    scriptLines.push(`  import type { ${elementTypeName} } from '${importSource}'`)
  }

  scriptLines.push(...extensionImports, `  ${registerFunctionName}()`, '', destructureProps)

  if (needsElement) {
    scriptLines.push(`  let element: ${elementTypeName} | undefined`)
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
