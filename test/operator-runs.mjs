import assert from 'node:assert/strict'
import hljs from 'highlight.js'
import carve from '../src/index.js'

hljs.registerLanguage('carve', carve)

function operators(run) {
    const html = hljs.highlight(`a ${run} b`, { language: 'carve' }).value
    return [...html.matchAll(/<span class="hljs-literal">([^<]*)<\/span>/g)]
        .map((match) => match[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>'))
}

for (const run of ['-->', '<--', '<-->', '--->', '<---', '<--->', '==>', '<==', '<==>', '===>', '<===', '<===>', '!=', '<=', '>=']) {
    assert.deepEqual(operators(run), [run], run)
}
for (const run of ['<->', '<=>', '!==', '<====>', '<---->']) {
    assert.deepEqual(operators(run), [], run)
}
console.log('20 exact operator runs and exclusions passed')
