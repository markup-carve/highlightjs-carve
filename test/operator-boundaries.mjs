import assert from 'node:assert/strict'
import hljs from 'highlight.js/lib/core'
import carve from '../src/index.js'

hljs.registerLanguage('carve', carve)

function check(source, expected) {
    const html = hljs.highlight(source + ' tail', { language: 'carve' }).value
    assert.ok(html.endsWith('</span> tail'), html)
    const literals = [...html.matchAll(/<span class="hljs-literal">([^<]*)<\/span>/g)]
        .map((match) => match[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>'))
    assert.deepEqual(literals, expected, source)
}

for (const run of ['--', '---', '-->', '--->', '<--', '<-->', '==>', '===>', '<==', '<===']) {
    for (const sign of run.endsWith('>') ? ['!=', '<=', '>='] : ['!=', '<=']) {
        check(`{=x${run}${sign}=}`, [run, sign])
    }
}
check('{===>!==}', ['==>', '!='])
check('{==>!==}', [])
for (const text of ['=><=', '=>>=', 'x<->=', 'x<<->=']) check(`{=${text}=}`, [])
for (const text of ['x\\-->!=', 'x\\==>!=', 'x\\<==!=']) check(`{=${text}=}`, [])
for (const sign of ['!=', '<=', '>=']) {
    check(`{-x${sign}-->-}`, [sign, '-->'])
    check(`{-x${sign}--->-}`, [sign, '--->'])
}
for (const mark of ['=', '-']) {
    const wrap = (text) => `{${mark}x${text}${mark}}`
    for (const size of [4, 5, 8, 30]) {
        const shaft = '-'.repeat(size)
        check(wrap('--><' + shaft), ['-->'])
        check(wrap('>=' + shaft + '>'), ['>='])
        check(wrap(shaft + '>--!='), ['--', '!='])
    }
}

for (const [source, expected] of [
    ['a >=----> b', 'a <span class="hljs-literal">&gt;=</span>----&gt; b'],
    ['a ---->--!= b', 'a ----&gt;<span class="hljs-literal">--</span><span class="hljs-literal">!=</span> b'],
    ['a ---->= b', 'a ----&gt;= b'],
]) {
    assert.equal(hljs.highlight(source, { language: 'carve' }).value, expected)
}
