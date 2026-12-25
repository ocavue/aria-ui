// @ts-check

/**
 * @type {import('knip').KnipConfig}
 */
const config = {
  ignore: ['packages/cli/test/fixture/**'],
  ignoreDependencies: ['@typescript/lib-dom', 'wrangler'],
  workspaces: {
    '.': {
      entry: ['bundle-stats.config.ts'],
    },
    './website': {
      entry: ['src/stories/*.stories.ts', 'src/styles/*.css', 'src/content/docs/**/*.mdx'],
    },
  },
}

export default config
