import assert from 'node:assert/strict'
import hljs from 'highlight.js'

hljs.registerLanguage('csv', () => ({ name: 'Custom CSV', contains: [] }))
hljs.registerLanguage('tsv', () => ({ name: 'Custom TSV', contains: [] }))
globalThis.hljs = hljs

const { default: carve } = await import('../src/languages/carve.mjs')
assert.equal(typeof carve, 'function')
assert.equal(hljs.getLanguage('csv').name, 'Custom CSV')
assert.equal(hljs.getLanguage('tsv').name, 'Custom TSV')
assert.ok(hljs.getLanguage('carve'))
console.log('Carve-only ESM entry preserves existing CSV and TSV languages')
