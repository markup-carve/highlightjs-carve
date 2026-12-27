import assert from 'node:assert/strict'
import hljs from 'highlight.js/lib/core'

hljs.registerLanguage('csv', () => ({ name: 'Custom CSV', contains: [] }))
globalThis.hljs = hljs

const { default: carve, csv, tsv } = await import('../src/index.js')
assert.equal(hljs.getLanguage('csv').name, 'Custom CSV')
assert.equal(hljs.getLanguage('tsv').name, 'TSV', 'a missing language is still registered')
assert.ok(hljs.getLanguage('carve'))
assert.equal(globalThis.hljs, hljs)
for (const definition of [carve, csv, tsv]) assert.equal(typeof definition, 'function')

hljs.registerLanguage('csv', csv)
assert.equal(hljs.getLanguage('csv').name, 'CSV', 'an explicit registration replaces')
console.log('Root ESM entry preserves an existing CSV language and registers a missing TSV language')
