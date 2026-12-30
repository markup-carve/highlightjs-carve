# highlightjs-carve

[![CI](https://github.com/markup-carve/highlightjs-carve/actions/workflows/ci.yml/badge.svg)](https://github.com/markup-carve/highlightjs-carve/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/highlightjs-carve)](https://www.npmjs.com/package/highlightjs-carve)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

This package adds Carve syntax highlighting to [highlight.js](https://highlightjs.org/) for apps that display Carve documents or `.crv` source. See the [Carve documentation](https://markup-carve.github.io/carve/).

## Install

Requires highlight.js 11.

```sh
npm install highlight.js highlightjs-carve
```

## Usage

```js
import hljs from 'highlight.js'
import carve from 'highlightjs-carve'

hljs.registerLanguage('carve', carve)
const source = '# Heading /italic/'
const { value } = hljs.highlight(source, { language: 'carve' })
```

The root entry and `carve.mjs` expose the Carve 0.2 definition. The `carve.js` UMD entry supports classic scripts and `require('highlightjs-carve/carve.js')`. Register the package's `csv` and `tsv` exports to color delimited fence bodies. The grammar comes from the `@markup-carve/carve-grammars` dependency in `package.json`.

## Documentation

- [Carve documentation](https://markup-carve.github.io/carve/)
- [Development guide](docs/development.md)
