// Options: https://github.com/rexxars/bundle-stats/blob/v2.0.3/src/types.ts#L45-L52
export default {
  packages: [
    { root: 'packages/core', importTime: false },
    { root: 'packages/utils', importTime: false },
    { root: 'packages/elements', importTime: false },
  ],
  significance: { bundle: { bytes: 100, percent: 0.5 } },
}
