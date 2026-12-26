import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import astrobook from 'astrobook'
import starlightThemeNova from 'starlight-theme-nova'
import { defaultServerConditions } from 'vite'

const repo = 'https://github.com/ocavue/aria-ui'

export default defineConfig({
  site: 'https://aria-ui.pages.dev',
  integrations: [
    starlight({
      title: 'Aria UI',
      social: [{ icon: 'github', label: 'GitHub', href: repo }],
      editLink: { baseUrl: `${repo}/edit/master/website/` },
      sidebar: [
        { label: 'Getting Started', items: [{ autogenerate: { directory: 'getting-started' } }] },
        { label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
        { label: 'Components', items: [{ autogenerate: { directory: 'components' } }] },
        { label: 'Playground', link: '/playground/' },
      ],
      customCss: ['./src/styles/docs.css'],
      plugins: [
        starlightThemeNova({
          nav: [
            { label: 'Docs', href: '/getting-started/introduction/' },
            { label: 'Components', href: '/components/listbox/' },
            { label: 'Playground', href: '/playground/' },
          ],
        }),
      ],
    }),
    astrobook({
      directory: 'src/stories',
      title: 'Aria UI',
      subpath: 'playground/',
      css: ['./src/styles/playground.css'],
      homeContent: {
        subtitle: 'Unstyled Light-DOM-Only Web Components',
        title: 'Aria UI',
        repo: { href: repo },
        version: false,
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      conditions: ['aria-ui-source'],
    },
    ssr: {
      resolve: {
        conditions: ['aria-ui-source', ...defaultServerConditions],
      },
    },
  },
})
