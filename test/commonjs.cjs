const assert = require('node:assert/strict')
const hljs = require('highlight.js/lib/core')
const carve = require('highlightjs-carve/carve.js')
const { csv, tsv } = require('highlightjs-carve/delimited.js')

for (const [name, definition] of Object.entries({ carve, csv, tsv })) {
    assert.equal(typeof definition, 'function', name)
    hljs.registerLanguage(name, definition)
}
assert.match(hljs.highlight('a --> b', { language: 'carve' }).value, /hljs-literal/)
console.log('CommonJS require returns the Carve, CSV and TSV definitions')
