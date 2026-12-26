import { rm } from 'node:fs/promises'

const outdir = 'dist'

// Bun has no UMD output format, so wrap the IIFE bundle of src/umd.js in a factory function.
// The result works with script tags (window.printJS), require() and AMD loaders.
const umd = {
  banner: `(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') module.exports = factory()
  else if (typeof define === 'function' && define.amd) define([], factory)
  else root.printJS = factory()
})(typeof self !== 'undefined' ? self : this, function () {
var umdExport;`,
  footer: `return umdExport
});`
}

export async function build() {
  const js = { outdir, target: 'browser', minify: true, sourcemap: 'linked' } as const

  await Promise.all([
    Bun.build({ ...js, ...umd, entrypoints: ['src/umd.js'], format: 'iife', naming: 'print.js' }),
    Bun.build({ ...js, entrypoints: ['src/index.js'], format: 'esm', naming: 'print.mjs' }),
    buildCss()
  ])
}

async function buildCss() {
  const { outputs } = await Bun.build({ entrypoints: ['src/css/index.css'], minify: true })
  // The minifier turns the escaped close icon into a literal character, so declare the encoding
  await Bun.write(`${outdir}/print.css`, '@charset "utf-8";' + (await outputs[0]!.text()))
}

if (import.meta.main) {
  await rm(outdir, { recursive: true, force: true })
  await build()
  for (const name of new Bun.Glob('*').scanSync(outdir)) {
    console.log(`${outdir}/${name}  ${(Bun.file(`${outdir}/${name}`).size / 1000).toFixed(1)} kB`)
  }
}
