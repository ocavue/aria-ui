import type {
  GenerateOptions,
  PropFallbackExtensionOptions,
  WrapperApplyContext,
  WrapperExtension,
  WrapperMatchContext,
} from './options'
import type { ComponentInfo } from './parse'

export type WrapperImport = {
  moduleSpecifier: string
  namedImports: string[]
}

export type WrapperExtensionSlots = {
  imports: WrapperImport[]
  setupStatements: string[]
  renderPropsExpression?: string
  reactPropOverrides: Record<string, string>
  svelteScriptStatements: string[]
}

export function propFallback(options: PropFallbackExtensionOptions): WrapperExtension {
  if (options.prop.length === 0) {
    throw new Error('propFallback requires a non-empty prop name')
  }

  return {
    name: `propFallback:${options.prop}`,
    match(context) {
      const hasProp = context.component.props.some((prop) => prop.name === options.prop)
      return hasProp && (options.match?.(context) ?? true)
    },
    apply(context) {
      const resolver = options.frameworks[context.framework]
      if (!resolver) {
        return
      }

      const callExpression = resolver.callExpression ?? `${resolver.importName}()`
      const fallbackVar = `${context.getPropVariable(options.prop)}Fallback`

      context.addImport(resolver.importSource, [resolver.importName])

      switch (context.framework) {
        case 'react':
        case 'preact':
        case 'vue':
        case 'solid':
          context.addSetupStatement(`const ${fallbackVar} = ${callExpression};`)
          context.setReactPropOverride(options.prop, `?? ${fallbackVar}`)
          break

        case 'svelte':
          context.addSvelteScriptStatement(`const ${fallbackVar} = ${callExpression}`)
          context.setReactPropOverride(options.prop, `?? ${fallbackVar}`)
          break
      }
    },
  }
}

export function getWrapperExtensionSlots(
  component: ComponentInfo,
  options: GenerateOptions,
): WrapperExtensionSlots {
  const slots: WrapperExtensionSlots = {
    imports: [],
    setupStatements: [],
    reactPropOverrides: {},
    svelteScriptStatements: [],
  }

  const extensions = options.wrapperExtensions ?? []
  if (extensions.length === 0) {
    return slots
  }

  // Pre-compute sorted prop variable names for extensions
  const sortedProps = [...component.props].sort((a, b) => a.name.localeCompare(b.name))
  const propVariableMap = new Map<string, string>()
  for (const [index, prop] of sortedProps.entries()) {
    propVariableMap.set(prop.name, `p${index}`)
  }

  const matchContext: WrapperMatchContext = {
    framework: options.framework,
    component,
    importSource: options.importSource,
  }

  const applyContext: WrapperApplyContext = {
    ...matchContext,
    getPropVariable(propName) {
      const variable = propVariableMap.get(propName)
      if (!variable) {
        throw new Error(`Unknown prop: ${propName}`)
      }
      return variable
    },
    addImport(moduleSpecifier, namedImports) {
      if (namedImports.length === 0) {
        return
      }

      const existingImport = slots.imports.find((item) => item.moduleSpecifier === moduleSpecifier)
      if (existingImport) {
        for (const namedImport of namedImports) {
          if (!existingImport.namedImports.includes(namedImport)) {
            existingImport.namedImports.push(namedImport)
          }
        }
        return
      }

      slots.imports.push({
        moduleSpecifier,
        namedImports: [...namedImports],
      })
    },
    addSetupStatement(statement) {
      if (!slots.setupStatements.includes(statement)) {
        slots.setupStatements.push(statement)
      }
    },
    setRenderPropsExpression(expression) {
      slots.renderPropsExpression = expression
    },
    setReactPropOverride(propName, expression) {
      slots.reactPropOverrides[propName] = expression
    },
    addSvelteScriptStatement(statement) {
      if (!slots.svelteScriptStatements.includes(statement)) {
        slots.svelteScriptStatements.push(statement)
      }
    },
  }

  for (const extension of extensions) {
    if (extension.match?.(matchContext) === false) {
      continue
    }
    extension.apply(applyContext)
  }

  return slots
}
