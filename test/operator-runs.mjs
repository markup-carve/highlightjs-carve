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
for (const source of ['{=a -->=} tail', '{=x<=>=} tail', '{=x----=} tail', '{-x--} tail', '{-x<->-} tail']) {
    const html = hljs.highlight(source, { language: 'carve' }).value
    assert.match(html, /<\/span> tail$/, source)
}
for (const [source, expected] of [
    ['{-a <=---} tail', '<span class="hljs-literal">&lt;=</span><span class="hljs-literal">--</span>-}</span> tail'],
    ['{=a <=--=} tail', '<span class="hljs-literal">&lt;=</span><span class="hljs-literal">--</span>=}</span> tail'],
    ['{-x !=--}', '<span class="hljs-literal">!=</span>--}'],
    ['{=x !=-=}', '<span class="hljs-literal">!=</span>-=}'],
    ['a <---} b', '<span class="hljs-literal">&lt;---</span>} b'],
]) {
    assert.ok(hljs.highlight(source, { language: 'carve' }).value.includes(expected), source)
}
for (const [source, run] of [
    ['a >-- b', '--'], ['a=-- b', '--'], ['a >---- b', '----'],
    ['a -->> b', '-->'], ['a -->< b', '-->'], ['a <==< b', '<=='],
    ['a --< b', '--'], ['a -->- b', '-->'], ['a --! b', '--'],
    ['a--=b', '--'], ['a---=b', '---'], ['a-->!b', '-->'], ['a!-->b', '-->'], ['a<--!b', '<--'],
]) {
    const html = hljs.highlight(source, { language: 'carve' }).value
    assert.ok(html.includes(`<span class="hljs-literal">${run.replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</span>`), source)
}
for (const source of ['>no space\n+', '-\titem\n+']) {
    const html = hljs.highlight(source, { language: 'carve' }).value
    assert.ok(!html.includes('<span class="hljs-punctuation">+</span>'), source)
}
assert.deepEqual(operators('<----'), [], 'C2-I-115, CC-8092: a long left shaft stays plain')
assert.deepEqual(operators('-------->'), [], 'long invalid shaft stays plain')
console.log('20 exact operator runs and exclusions plus 10 closer cases plus 15 dash and arrow cases and 2 invalid plus hosts passed')
