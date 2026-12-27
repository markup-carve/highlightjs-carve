import assert from 'node:assert/strict'
import hljs from 'highlight.js/lib/core'

hljs.registerLanguage('csv', () => ({ name: 'Custom CSV', contains: [] }))
Object.defineProperty(globalThis, 'hljs', { get: () => hljs, configurable: true })

const { default: carve, csv, tsv } = await import('../src/index.js')
assert.equal(hljs.getLanguage('csv').name, 'Custom CSV')
assert.equal(hljs.getLanguage('tsv').name, 'TSV', 'a missing language is still registered')
assert.ok(hljs.getLanguage('carve'))
assert.equal(globalThis.hljs, hljs)
for (const definition of [carve, csv, tsv]) assert.equal(typeof definition, 'function')

hljs.registerLanguage('csv', csv)
assert.equal(hljs.getLanguage('csv').name, 'CSV', 'an explicit registration replaces')

// A second copy of the entry must not put the first languages back, and any other global is left alone.
await import('../src/index.js?again')
assert.equal(hljs.getLanguage('csv').name, 'CSV')
for (const other of [{}, { registerLanguage() {} }]) {
    Object.defineProperty(globalThis, 'hljs', { value: other, configurable: true })
    await import(`../src/keep-registered.js?${Object.keys(other).length}`)
}
console.log('Root ESM entry preserves an existing CSV language and registers a missing TSV language')
