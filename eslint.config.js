// @ts-check

import { defineESLintConfig } from '@ocavue/eslint-config'

export default defineESLintConfig(
  {
    markdown: true,
    command: true,
  },
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error', 'assert'] }],
    },
    ignores: ['**/*.md', '**/*.md/**/*'],
  },
  {
    files: ['packages/*/src/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "BinaryExpression[operator='instanceof'][right.name=/^(Node|Text|Document|DocumentFragment|ShadowRoot|Window|Element|HTML\\w*Element|SVG\\w*Element|MathMLElement)$/]",
          message:
            'An object from another window fails `instanceof`. Use a check from `@ocavue/utils`, such as `isHTMLElement`, `isElement`, or `isElementLike`.',
        },
      ],
    },
  },
  {
    ignores: ['packages/cli/bin/aria-ui.mjs'],
  },
)
