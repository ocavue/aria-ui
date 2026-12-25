// @ts-check

import { playwright } from '@vitest/browser-playwright'
import { defu } from 'defu'

const debug = !!process.env.debug && !process.env.CI

/**
 * @returns {'chromium' | 'firefox' | 'webkit'}
 */
function resolveBrowserName() {
  const name = process.env.ARIA_UI_TEST_BROWSER
  if (!name) {
    return 'chromium'
  } else if (name === 'chromium' || name === 'firefox' || name === 'webkit') {
    return name
  } else {
    throw new Error(`Unsupported browser: ${name}`)
  }
}

/**
 * @returns {import('vitest/config').UserWorkspaceConfig}
 */
function getDefaultConfig() {
  const browserName = resolveBrowserName()

  return {
    resolve: {
      conditions: ['aria-ui-source'],
    },
    test: {
      maxWorkers: process.env.CI ? 1 : 2,
      retry: process.env.CI ? 2 : 0,
      fileParallelism: true,
      browser: {
        enabled: true,
        viewport: {
          width: 900,
          height: 600,
        },
        provider: playwright({
          launchOptions: {},
          contextOptions: {
            reducedMotion: 'reduce',
            hasTouch: true,
            permissions:
              browserName === 'chromium' ? ['clipboard-read', 'clipboard-write'] : undefined,
          },
        }),
        headless: !debug,
        ui: debug,
        locators: {
          exact: false,
        },
        screenshotFailures: debug,
        instances: [
          {
            browser: browserName,
          },
        ],
      },
    },
  }
}

/**
 * @param {import('vitest/config').UserWorkspaceConfig | undefined} [userConfig]
 * @returns {import('vitest/config').UserWorkspaceConfig}
 */
export function config(userConfig) {
  return defu(userConfig, getDefaultConfig())
}
