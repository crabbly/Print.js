# Changelog

## 2.0.0 (unreleased)

The first release of this fork of [crabbly/Print.js](https://github.com/crabbly/Print.js). Changes are relative to version 1.6.0 of the `print-js` package.

### Breaking changes

- The library is built for browsers that support ES2020. Internet Explorer and other browsers from before about 2020 can no longer run it.
- Bundlers now load an ES module build, so `import * as printJS from 'print-js'` no longer gives a callable function. Use `import printJS from 'print-js'`.
- HTML prints keep borders, box shadows and text decorations, because the default `targetStyles` now work. These styles are inlined, so they win over rules passed in `css` or `style` unless those rules use `!important`. Pass `targetStyles: []` to get the previous output.
- The package has an `exports` map. `print-js`, `print-js/dist/print` and the files in `print-js/dist/` can be imported, but files in `src` can't.
- The source map is called `print.js.map` instead of `print.map`.
- The Bower manifest is gone.

### Added

- `footer` and `footerStyle` options, which work like `header` and `headerStyle`.
- `frameRemoveDelay` option, which keeps the print frame for the given number of milliseconds after the print dialog closes.
- `header` for the `raw-html` type.
- ES module build in `dist/print.mjs`.
- Type declarations generated from the TypeScript sources, for both `import` and `require()`.

### Fixed

- `targetStyles` matches every style whose name contains one of the values. Before, only `'*'` had an effect.
- `ignoreElements` accepts a single id. Before, a string left out every element without an id.
- Base64 PDFs can start with a data URL prefix such as `data:application/pdf;base64,`.
- PDF printing works in Firefox 110 and later.

### Changed

- The print dialog opens one second after the content has loaded.
- The minified UMD bundle is about 20% smaller than a build of the same sources with the previous toolchain.
- The sources are written in TypeScript. Bun 1.5 builds, tests, lints and formats them, in place of webpack, Babel, Karma and Standard.
