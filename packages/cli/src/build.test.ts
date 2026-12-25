import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { describe, expect, test } from 'vitest'

import { build, propFallback, type Framework, type WrapperExtension } from './index'

const fixtureDir = path.join(import.meta.dirname, '..', 'test', 'fixture')

async function buildFixture(
  framework: Framework,
  wrapperExtensions: WrapperExtension[] | undefined,
  output: string,
): Promise<void> {
  await build({
    tsconfig: path.join(fixtureDir, 'tsconfig.json'),
    entry: path.join(fixtureDir, 'index.ts'),
    output,
    prefix: 'my',
    importSource: 'my-elements/widget',
    framework,
    wrapperExtensions,
  })
}

function createOutputDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'aria-ui-cli-'))
}

async function generate(
  framework: Framework,
  wrapperExtensions?: WrapperExtension[],
): Promise<Map<string, string>> {
  const output = createOutputDir()
  try {
    await buildFixture(framework, wrapperExtensions, output)
    const names = fs.readdirSync(output).sort()
    return new Map(names.map((name) => [name, fs.readFileSync(path.join(output, name), 'utf-8')]))
  } finally {
    fs.rmSync(output, { recursive: true })
  }
}

function formatFiles(files: Map<string, string>): string {
  return Array.from(files, ([name, content]) => `//// ${name}\n\n${content}`).join('\n')
}

async function generateAll(framework: Framework): Promise<string> {
  return formatFiles(await generate(framework))
}

const disabledFallback = propFallback({
  prop: 'disabled',
  match: ({ component }) => component.name !== 'WidgetItem',
  frameworks: {
    react: { importSource: '../context.ts', importName: 'useDisabled' },
    preact: { importSource: '../context.ts', importName: 'useDisabled' },
    solid: { importSource: '../context.ts', importName: 'useDisabled' },
    vue: {
      importSource: '../context.ts',
      importName: 'injectDisabled',
      callExpression: 'injectDisabled(false)',
    },
    svelte: { importSource: '../context.ts', importName: 'getDisabled' },
  },
})

const logger: WrapperExtension = {
  name: 'logger',
  match: ({ component }) => component.name === 'WidgetRoot' || component.name === 'WidgetPopup',
  apply(context) {
    context.addImport('../context.ts', ['log'])
    context.addImport('../logger.ts', ['createLogger'])
    context.addSetupStatement(`const logger = createLogger()\nlog(logger)`)
    context.addSvelteScriptStatement(`const logger = createLogger()\nlog(logger)`)
    if (context.component.name === 'WidgetRoot') {
      context.setReactPropOverride('value', `?? logger.value`)
    }
  },
}

async function generateExtended(framework: Framework): Promise<string> {
  const base = await generate(framework)
  const extended = await generate(framework, [disabledFallback, logger])
  for (const [name, content] of base) {
    if (extended.get(name) === content) {
      extended.delete(name)
    }
  }
  return formatFiles(extended)
}

describe('build', () => {
  test('generates react wrappers', async () => {
    expect(await generateAll('react')).toMatchSnapshot()
  })

  test('generates preact wrappers', async () => {
    expect(await generateAll('preact')).toMatchSnapshot()
  })

  test('generates solid wrappers', async () => {
    expect(await generateAll('solid')).toMatchSnapshot()
  })

  test('generates vue wrappers', async () => {
    expect(await generateAll('vue')).toMatchSnapshot()
  })

  test('generates svelte wrappers', async () => {
    expect(await generateAll('svelte')).toMatchSnapshot()
  })

  test('applies wrapper extensions to react wrappers', async () => {
    expect(await generateExtended('react')).toMatchSnapshot()
  })

  test('applies wrapper extensions to preact wrappers', async () => {
    expect(await generateExtended('preact')).toMatchSnapshot()
  })

  test('applies wrapper extensions to solid wrappers', async () => {
    expect(await generateExtended('solid')).toMatchSnapshot()
  })

  test('applies wrapper extensions to vue wrappers', async () => {
    expect(await generateExtended('vue')).toMatchSnapshot()
  })

  test('applies wrapper extensions to svelte wrappers', async () => {
    expect(await generateExtended('svelte')).toMatchSnapshot()
  })

  test('removes stale generated files', async () => {
    const output = createOutputDir()
    try {
      fs.writeFileSync(path.join(output, 'widget-old.gen.ts'), '')
      fs.writeFileSync(path.join(output, 'index.ts'), '')
      await buildFixture('react', undefined, output)
      expect(fs.readdirSync(output).sort()).toEqual([
        'index.gen.ts',
        'index.ts',
        'widget-item.gen.ts',
        'widget-popup.gen.ts',
        'widget-root.gen.ts',
        'widget-trigger.gen.ts',
      ])
    } finally {
      fs.rmSync(output, { recursive: true })
    }
  })
})
