import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: 'src/index.ts',
  platform: 'browser',
  target: 'es2021',
  dts: { tsc: { build: true, incremental: true } },
})
