import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: [
    'src/index.ts',
    './src/listbox/index.ts',
    './src/menu/index.ts',
    './src/overlay/index.ts',
    './src/popover/index.ts',
    './src/tooltip/index.ts',
  ],
  platform: 'browser',
  target: 'es2021',
  deps: { onlyBundle: ['@ocavue/utils'] },
  dts: { tsc: { build: true, incremental: true } },
})
