import { getWrapperExtensionSlots, type WrapperImport } from './extension'
import type { GenerateOptions } from './options'
import type { ComponentInfo } from './parse'

export interface WrapperProp {
  name: string
  comment: string
  declarationIndex: number
  variableName: string
  valueSuffix: string | undefined
}

export interface WrapperEvent {
  name: string
  comment: string
  declarationIndex: number
  variableName: string
  handlerName: string
}

/**
 * A framework-independent description of one wrapper component.
 */
export interface WrapperIR {
  componentName: string
  kebabName: string
  tagName: string
  importSource: string
  elementTypeName: string
  registerFunctionName: string
  propsTypeName: string
  elementPropsTypeName: string
  eventsTypeName: string
  props: WrapperProp[]
  events: WrapperEvent[]
  imports: WrapperImport[]
  setupStatements: string[]
}

export function createWrapperIR(component: ComponentInfo, options: GenerateOptions): WrapperIR {
  const slots = getWrapperExtensionSlots(component, options)
  const componentName = component.name
  const kebabName = toKebabCase(componentName)

  const props = component.props
    .map((prop, declarationIndex) => ({ ...prop, declarationIndex }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((prop, index) => ({
      name: prop.name,
      comment: prop.comment,
      declarationIndex: prop.declarationIndex,
      variableName: `p${index}`,
      valueSuffix: slots.reactPropOverrides[prop.name],
    }))

  const events = component.events
    .map((event, declarationIndex) => ({ ...event, declarationIndex }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((event, index) => ({
      name: event.name,
      comment: event.comment,
      declarationIndex: event.declarationIndex,
      variableName: `e${index}`,
      handlerName: toEventHandlerName(event.name),
    }))

  return {
    componentName,
    kebabName,
    tagName: `${options.prefix}-${kebabName}`,
    importSource: options.importSource,
    elementTypeName: `${componentName}Element`,
    registerFunctionName: `register${componentName}Element`,
    propsTypeName: `${componentName}Props`,
    elementPropsTypeName: `${componentName}ElementProps`,
    eventsTypeName: `${componentName}Events`,
    props,
    events,
    imports: slots.imports,
    setupStatements:
      options.framework === 'svelte' ? slots.svelteScriptStatements : slots.setupStatements,
  }
}

function toEventHandlerName(eventName: string): string {
  return `on${eventName.charAt(0).toUpperCase()}${eventName.slice(1)}`
}

function toKebabCase(str: string): string {
  return str.replaceAll(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
}
