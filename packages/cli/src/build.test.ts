import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { describe, expect, test } from 'vitest'

import { build } from './build'
import { FRAMEWORKS, propFallback, type Framework, type WrapperExtension } from './generate'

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
): Promise<string> {
  const output = createOutputDir()
  try {
    await buildFixture(framework, wrapperExtensions, output)
    return fs
      .readdirSync(output)
      .sort()
      .map((name) => `//// ${name}\n\n${fs.readFileSync(path.join(output, name), 'utf-8')}`)
      .join('\n')
  } finally {
    fs.rmSync(output, { recursive: true })
  }
}

describe('build', () => {
  test.for(FRAMEWORKS)('generates %s wrappers', async (framework) => {
    expect(await generate(framework)).toMatchSnapshot()
  })

  test.for(FRAMEWORKS)('applies wrapper extensions to %s wrappers', async (framework) => {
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
      match: ({ component }) => component.name === 'WidgetRoot',
      apply(context) {
        context.addImport('../context.ts', ['log'])
        context.addImport('../logger.ts', ['createLogger'])
        context.addSetupStatement(`const logger = createLogger()\nlog(logger)`)
        context.addSvelteScriptStatement(`const logger = createLogger()\nlog(logger)`)
        context.setReactPropOverride('value', `?? String(${context.getPropVariable('open')})`)
      },
    }

    expect(await generate(framework, [disabledFallback, logger])).toMatchSnapshot()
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
