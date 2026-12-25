import path from 'node:path'

import { IndentationText, Project, type SourceFile } from 'ts-morph'

import { emitPreact } from './emit-preact'
import { emitReact } from './emit-react'
import { GENERATED_COMMENT } from './emit-shared'
import { emitSolid } from './emit-solid'
import { emitSvelte, emitSvelteComponent } from './emit-svelte'
import { emitVue } from './emit-vue'
import { formatFile } from './format'
import { createWrapperIR, type WrapperIR } from './ir'
import type { Framework, GenerateOptions } from './options'
import type { ComponentInfo } from './parse'
import { vfs } from './vfs'

const emitters: Record<Framework, (sourceFile: SourceFile, wrapper: WrapperIR) => void> = {
  react: emitReact,
  preact: emitPreact,
  solid: emitSolid,
  vue: emitVue,
  svelte: emitSvelte,
}

async function writeFormattedFile(filePath: string, contents: string): Promise<void> {
  if (!filePath.endsWith('.svelte')) {
    contents = GENERATED_COMMENT + '\n\n' + contents
  }
  if (/\.[cm]?[jt]sx?$/i.test(filePath)) {
    contents = await formatFile(filePath, contents)
  }
  vfs.writeFile(filePath, contents)
}

async function writeSourceFile(
  project: Project,
  filePath: string,
  generate: (sourceFile: SourceFile) => void,
): Promise<void> {
  const sourceFile = project.createSourceFile(filePath, '', {
    overwrite: true,
  })
  generate(sourceFile)
  await writeFormattedFile(filePath, sourceFile.getFullText())
}

export async function generateFiles(
  components: ComponentInfo[],
  outputDir: string,
  options: GenerateOptions,
): Promise<number> {
  // Remove all existing generated files before writing new ones
  const existingFiles = vfs.readdir(outputDir)
  for (const file of existingFiles) {
    if (file.includes('.gen.')) {
      vfs.rm(path.join(outputDir, file))
    }
  }

  const project = new Project({
    manipulationSettings: {
      indentationText: IndentationText.TwoSpaces,
      useTrailingCommas: true,
    },
  })

  let counter = 0
  const wrappers: WrapperIR[] = []

  for (const component of components) {
    const wrapper = createWrapperIR(component, options)
    wrappers.push(wrapper)
    const fileName = getComponentFileName(wrapper)
    const filePath = path.join(outputDir, fileName)

    await writeSourceFile(project, filePath, (sourceFile) => {
      return emitters[options.framework](sourceFile, wrapper)
    })
    counter++

    if (options.framework === 'svelte') {
      const svelteFileName = getSvelteComponentFileName(wrapper)
      const svelteComponentPath = path.join(outputDir, svelteFileName)
      const svelteContents = emitSvelteComponent(wrapper)
      await writeFormattedFile(svelteComponentPath, svelteContents)
      counter++
    }
  }

  // Generate index.gen.ts barrel file
  const indexPath = path.join(outputDir, 'index.gen.ts')
  const indexContents = generateIndexFile(wrappers)
  await writeFormattedFile(indexPath, indexContents)
  counter++

  // Commit all changes to disk
  vfs.commit()

  return counter
}

function generateIndexFile(wrappers: WrapperIR[]): string {
  const lines: string[] = []
  for (const wrapper of wrappers) {
    const fileName = getComponentFileName(wrapper)
    const componentName = wrapper.componentName
    const exports = [componentName, `type ${componentName}Props`]

    lines.push(`export { ${exports.join(', ')} } from './${fileName}'`)
  }

  return lines.join('\n\n') + '\n'
}

function getComponentFileName(wrapper: WrapperIR): string {
  return `${wrapper.kebabName}.gen.ts`
}

function getSvelteComponentFileName(wrapper: WrapperIR): string {
  return `${wrapper.kebabName}.gen.svelte`
}
