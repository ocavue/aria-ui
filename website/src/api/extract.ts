import path from 'node:path'

import type { PropDeclaration } from '@aria-ui/core'
import * as listbox from '@aria-ui/elements/listbox'
import * as menu from '@aria-ui/elements/menu'
import * as popover from '@aria-ui/elements/popover'
import * as tooltip from '@aria-ui/elements/tooltip'
import { Project, SyntaxKind, type InterfaceDeclaration, type SourceFile } from 'ts-morph'

const runtimeExports: Record<string, unknown> = { ...listbox, ...menu, ...popover, ...tooltip }

export interface PropDoc {
  name: string
  attribute: string | undefined
  type: string
  defaultValue: string | undefined
  description: string
}

export interface EventDoc {
  name: string
  type: string
  detailType: string
  description: string
}

export interface TableRowDoc {
  name: string
  description: string
}

export interface ElementDoc {
  name: string
  tagName: string
  props: PropDoc[]
  events: EventDoc[]
  dataAttributes: TableRowDoc[]
  cssVariables: TableRowDoc[]
}

let entryFile: SourceFile | undefined

function getEntryFile(): SourceFile {
  if (!entryFile) {
    const packageDir = path.resolve(process.cwd(), '../packages/elements')
    const project = new Project({ tsConfigFilePath: path.join(packageDir, 'tsconfig.json') })
    entryFile = project.getSourceFileOrThrow(path.join(packageDir, 'src/index.ts'))
  }
  return entryFile
}

const cache = new Map<string, ElementDoc>()

/**
 * Returns the API of one element, such as `MenuRoot`.
 */
export function getElementDoc(name: string): ElementDoc {
  let doc = cache.get(name)
  if (!doc) {
    doc = extractElementDoc(name)
    cache.set(name, doc)
  }
  return doc
}

function extractElementDoc(name: string): ElementDoc {
  const classDeclaration = getEntryFile()
    .getExportedDeclarations()
    .get(`${name}Element`)
    ?.find((declaration) => declaration.isKind(SyntaxKind.ClassDeclaration))
  if (!classDeclaration) {
    throw new Error(`Unable to find the exported class "${name}Element" in @aria-ui/elements`)
  }

  const sourceFile = classDeclaration.getSourceFile()
  const comment = classDeclaration
    .getJsDocs()
    .map((jsDoc) => jsDoc.getInnerText())
    .join('\n')
  const tagName = /^`<([a-z-]+)>`/.exec(comment)?.[1]
  if (!tagName) {
    throw new Error(`The JSDoc of "${name}Element" must start with its tag name`)
  }

  return {
    name,
    tagName,
    props: extractProps(sourceFile, name),
    events: extractEvents(sourceFile, name),
    dataAttributes: extractTable(comment, 'Data attributes:'),
    cssVariables: extractTable(comment, 'CSS variables:'),
  }
}

function extractProps(sourceFile: SourceFile, name: string): PropDoc[] {
  const members = extractMembers(sourceFile.getInterfaceOrThrow(`${name}Props`))
  const declarations = runtimeExports[`${name}PropsDeclaration`] as
    | Record<string, PropDeclaration<unknown>>
    | undefined
  if (!declarations) {
    throw new Error(`Unable to find the export "${name}PropsDeclaration" in @aria-ui/elements`)
  }

  return members.map(({ name, type, defaultValue, description }) => ({
    name,
    attribute: declarations[name].attribute || undefined,
    type,
    defaultValue,
    description,
  }))
}

function extractEvents(sourceFile: SourceFile, name: string): EventDoc[] {
  const declaration = sourceFile.getInterface(`${name}Events`)
  if (!declaration) return []

  return extractMembers(declaration).map(({ name, type, detailType, description }) => ({
    name,
    type,
    detailType,
    description,
  }))
}

interface MemberDoc {
  name: string
  type: string
  detailType: string
  defaultValue: string | undefined
  description: string
}

function extractMembers(declaration: InterfaceDeclaration): MemberDoc[] {
  return declaration
    .getType()
    .getProperties()
    .map((property) => {
      const signature = property.getDeclarations()[0].asKindOrThrow(SyntaxKind.PropertySignature)
      const jsDocs = signature.getJsDocs()
      const defaultTag = jsDocs
        .flatMap((jsDoc) => jsDoc.getTags())
        .find((tag) => tag.getTagName() === 'default')

      return {
        name: property.getName(),
        type: signature.getTypeNodeOrThrow().getText(),
        detailType:
          signature.getType().getProperty('detail')?.getTypeAtLocation(signature).getText() ?? '',
        defaultValue: defaultTag?.getCommentText()?.trim(),
        description: jsDocs
          .map((jsDoc) => jsDoc.getDescription().trim())
          .join('\n')
          .replaceAll(/\s+/g, ' '),
      }
    })
}

function extractTable(comment: string, title: string): TableRowDoc[] {
  const lines = comment.split('\n')
  const start = lines.indexOf(title)
  if (start === -1) return []

  const rows: TableRowDoc[] = []
  for (const line of lines.slice(start + 1)) {
    if (!line.trim()) {
      if (rows.length > 0) break
      continue
    }
    const cells = line.split('|').map((cell) => cell.trim())
    const nameCell = /^`(.+)`$/.exec(cells[1] ?? '')
    if (nameCell) {
      rows.push({ name: nameCell[1], description: cells[2] })
    }
  }
  if (rows.length === 0) {
    throw new Error(`Unable to read the table below "${title}"`)
  }
  return rows
}
