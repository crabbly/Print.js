# Print.js

[![Software License](https://img.shields.io/badge/license-MIT-brightgreen.svg?style=flat)](LICENSE)
[![npm](https://img.shields.io/npm/v/print-js.svg)](https://www.npmjs.com/package/print-js)

A tiny javascript library to help printing from the web.

> For documentation and examples please visit: [printjs.crabbly.com](http://printjs.crabbly.com)

## Installation

You can download the latest version of Print.js from the [GitHub releases](https://github.com/crabbly/Print.js/releases/latest) or use the [Print.js CDN](http://printjs.crabbly.com/#cdn) available on the documentation page.

To install via npm:

```bash
npm install print-js --save
```

To install via yarn:

```bash
yarn add print-js
```

To install via Bun:

```bash
bun add print-js
```

Import the library into your project:

```js
import printJS from 'print-js'
```

or load it with a script tag, which defines `window.printJS`:

```html
<link rel="stylesheet" href="dist/print.css">
<script src="dist/print.js"></script>
```

The package includes TypeScript types.

## Browser support

The library is built for browsers that support ES2020. Internet Explorer is not supported.

## Documentation

You can find documentation at [printjs.crabbly.com](http://printjs.crabbly.com/#documentation).

## Contributing to Print.js

Contributions to Print.js are greatly welcomed and encouraged.

##### Using issues

The [issue tracker](https://github.com/crabbly/Print.js/issues) is the preferred channel for reporting bugs, requesting new features and submitting pull requests.

Keep in mind that we would like to keep this a lightweight library.

Please do not use the issues channel for support requests. For help with using Print.js, please ask questions on Stack Overflow and use the tag `printjs`.

##### Reporting bugs

Well structured, detailed bug reports are hugely valuable for the project.

* Check the issue search to see if it has already been reported.
* Isolate the problem to a simple test case.
* Create a codepen, fiddle, codesandbox or similar online example replicating the issue.

Please provide any additional details associated with the bug.

##### Pull requests

Clear, concise pull requests are excellent at continuing the project's community driven growth.  

Please make your commits in logical sections with clear commit messages.  

##### Setting up a dev environment

The library is written in TypeScript. [Bun](https://bun.com) 1.5 or later builds, tests, type checks, lints and formats it.

```bash
bun install
bun run build
```

The build writes these files to `dist`:

| File                        | Contents                                          |
| --------------------------- | ------------------------------------------------- |
| `print.js`                  | UMD bundle for script tags, `require()` and AMD   |
| `print.mjs`                 | ES module                                         |
| `print.css`                 | Styles of the loading modal                       |
| `print.d.ts`, `print.d.mts` | Type declarations for `require()` and `import`    |

##### Tests

To run the unit tests, or run them with a coverage report:

```bash
bun run test
bun run coverage
```

To check types, code style and formatting:

```bash
bun run typecheck
bun run lint
```

`bun run format` fixes most style issues.

To manually test the library features:

```bash
bun run start
```

This serves `test/manual/index.html` at `http://localhost:8080/test/manual/` and rebuilds the library when a source file changes.

## License

Print.js is available under the [MIT license](https://github.com/crabbly/Print.js/blob/master/LICENSE).
