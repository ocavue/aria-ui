#!/usr/bin/env node
// Bundles each entry of `@aria-ui/elements` with its dependencies and compares the gzip size with `size-budgets.json`.

// @ts-check

import { readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

import { rolldown } from 'rolldown'

const ROOT_DIR = path.join(import.meta.dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'packages/elements/dist')
const BUDGETS_PATH = path.join(import.meta.dirname, 'size-budgets.json')

/**
 * @param {string} entry
 * @returns {Promise<number>}
 */
async function measureGzipBytes(entry) {
  const bundle = await rolldown({
    input: path.join(DIST_DIR, entry),
    platform: 'browser',
    logLevel: 'silent',
  })
  const { output } = await bundle.generate({ format: 'esm', minify: true })
  await bundle.close()
  const code = output.map((chunk) => (chunk.type === 'chunk' ? chunk.code : '')).join('')
  return gzipSync(code, { level: 9 }).byteLength
}

/** @type {Record<string, number>} */
const budgets = JSON.parse(readFileSync(BUDGETS_PATH, 'utf8'))

let failed = false
for (const [entry, budgetBytes] of Object.entries(budgets)) {
  const gzipBytes = await measureGzipBytes(entry)
  const passed = gzipBytes <= budgetBytes
  failed ||= !passed
  process.stdout.write(
    `${passed ? 'ok  ' : 'FAIL'} ${entry}: ${gzipBytes} bytes gzip, budget ${budgetBytes}\n`,
  )
}

if (failed) {
  console.error(`Size is over budget. Reduce the size, or raise the budget in ${BUDGETS_PATH}.`)
  process.exit(1)
}
