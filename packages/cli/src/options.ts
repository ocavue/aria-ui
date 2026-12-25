import type { ComponentInfo } from './parse'

export type Framework = 'react' | 'preact' | 'solid' | 'vue' | 'svelte'

export const FRAMEWORKS: Framework[] = ['react', 'preact', 'solid', 'vue', 'svelte']

export interface GenerateOptions {
  prefix: string
  importSource: string
  framework: Framework
  wrapperExtensions?: WrapperExtension[]
}

export interface WrapperMatchContext {
  framework: Framework
  component: ComponentInfo
  importSource: string
}

export interface WrapperApplyContext extends WrapperMatchContext {
  getPropVariable(propName: string): string
  addImport(moduleSpecifier: string, namedImports: string[]): void
  addSetupStatement(statement: string): void
  setRenderPropsExpression(expression: string): void
  setReactPropOverride(propName: string, expression: string): void
  addSvelteScriptStatement(statement: string): void
}

export interface WrapperExtension {
  name: string
  match?: (context: WrapperMatchContext) => boolean
  apply(context: WrapperApplyContext): void
}

export interface FrameworkHookResolver {
  importSource: string
  importName: string
  callExpression?: string
}

export interface PropFallbackExtensionOptions {
  prop: string
  match?: (context: WrapperMatchContext) => boolean
  frameworks: Partial<Record<Framework, FrameworkHookResolver>>
}
