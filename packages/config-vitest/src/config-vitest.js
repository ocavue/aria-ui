// @ts-check

import { playwright } from '@vitest/browser-playwright'
import { defu } from 'defu'

const debug = !!process.env.debug && !process.env.CI

/**
 * @returns {import('vitest/config').UserWorkspaceConfig}
 */
function getDefaultConfig() {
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
            browser: 'chromium',
          },
          {
            browser: 'firefox',
          },
          {
            browser: 'webkit',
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
