import { rm } from 'node:fs/promises'
import { basename } from 'node:path'

const outdir = 'dist'

// Bun has no UMD output format, so wrap the IIFE bundle of src/umd.js in a factory function.
// The result works with script tags (window.printJS), require() and AMD loaders.
const umd = {
  banner: `(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') module.exports = factory()
  else if (typeof define === 'function' && define.amd) define([], factory)
  else root.printJS = factory()
})(typeof self !== 'undefined' ? self : this, function () {
var umdModule = {};`,
  footer: `return umdModule.exports
});`
}

export async function build() {
  const js = { outdir, target: 'browser', minify: true, sourcemap: 'linked' } as const

  await Promise.all([
    Bun.build({ ...js, ...umd, entrypoints: ['src/umd.ts'], format: 'iife', naming: 'print.js' }),
    Bun.build({ ...js, entrypoints: ['src/index.ts'], format: 'esm', naming: 'print.mjs' }),
    buildCss(),
    buildTypes()
  ])
}

async function buildCss() {
  const { outputs } = await Bun.build({ entrypoints: ['src/css/index.css'], minify: true })
  // The minifier turns the escaped close icon into a literal character, so declare the encoding
  await Bun.write(`${outdir}/print.css`, '@charset "utf-8";' + (await outputs[0]!.text()))
}

async function buildTypes() {
  const { outputs } = await Bun.build({ entrypoints: ['src/index.ts'], dts: true, minify: true })
  const declaration = async (name: string) => {
    const output = outputs.find(({ kind, path }) => kind === 'declaration' && basename(path) === name)
    if (!output) throw new Error(`No type declarations for ${name}`)
    return output.text()
  }

  const index = await declaration('index.d.ts')
  const exportDefault = 'export default printJS;'
  if (!index.includes(exportDefault)) throw new Error(`Expected "${exportDefault}" in index.d.ts`)

  await Bun.write(`${outdir}/types.d.ts`, await declaration('types.d.ts'))
  // require() returns the function itself, import finds it in the default export
  await Bun.write(`${outdir}/print.d.ts`, index.replace(exportDefault, 'export = printJS;'))
  await Bun.write(`${outdir}/print.d.mts`, index)
}

if (import.meta.main) {
  await rm(outdir, { recursive: true, force: true })
  await build()
  for (const name of new Bun.Glob('*').scanSync(outdir)) {
    console.log(`${outdir}/${name}  ${(Bun.file(`${outdir}/${name}`).size / 1000).toFixed(1)} kB`)
  }
}
