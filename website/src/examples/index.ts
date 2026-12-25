import type { AstroComponentFactory } from 'astro/runtime/server/index.js'

const components = import.meta.glob<AstroComponentFactory>('./*/*.html', {
  eager: true,
  import: 'default',
})

const htmlSources = import.meta.glob<string>('./*/*.html', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const cssSources = import.meta.glob<string>('./*/*.css', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const storySources = import.meta.glob<string>('../stories/*.stories.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
})

export interface Example {
  name: string
  Component: AstroComponentFactory
  html: string
  css: string | undefined
}

export function getExample(name: string): Example {
  const [group] = name.split('/')
  const Component = components[`./${name}.html`]
  const html = htmlSources[`./${name}.html`]
  if (!Component || html == null) {
    const names = Object.keys(components).map((key) => key.slice(2, -5))
    throw new Error(`Unknown example "${name}". Available examples: ${names.join(', ')}`)
  }
  if (!storySources[`../stories/${group}.stories.ts`]?.includes(`'${name}'`)) {
    throw new Error(`The example "${name}" has no story in src/stories/${group}.stories.ts`)
  }
  return { name, Component, html, css: cssSources[`./${group}/${group}.css`] }
}
