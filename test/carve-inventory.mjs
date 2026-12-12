import assert from 'node:assert/strict'
import hljs from 'highlight.js'
import carve from '../src/index.js'

hljs.registerLanguage('carve', carve)

// Each source is an upgrade or clause case in the 0.2 grammar inventory.
// Old spellings are intentional negative cases.
const cases = [
    ['U-001', 'text\n# Heading\n', [], ['section']],
    ['C2-B-240', '- first\n+\n> note\n', ['bullet', 'quote', 'punctuation'], []],
    ['U-031', '{.note}\n\nParagraph.\n', ['attr'], []],
    ['U-032', '{.a\n .b}\nParagraph.\n', [], ['attr']],
    ['U-044', 'para\n\n---\n\n___\n', [], ['meta']],
    ['U-045', '* * *\n\n- - -\n', ['bullet'], ['meta']],
    ['U-049', '```\ncode\n   ```\nafter\n', ['code'], []],
    ['U-050', '%%%\nhidden\n%%% visible?\nafter\n', ['comment'], []],
    ['U-055', '| a | b |\n|---|--:|\n| 1 | 2 |\n', ['table-boundary'], ['table-alignment']],
    ['U-056', '|=< a |=> b |=~ c |\n', ['table-header'], ['table-alignment']],
    ['U-063', '| a | b |\n\n^ Caption\n', ['caption_'], []],
    ['U-065', 'an _underlined_ word\n', [], ['emphasis']],
    ['U-066', 'a ~struck~ word\n', [], ['deletion']],
    ['U-067', 'a =marked= word\n', [], ['addition']],
    ['U-068', '/*bold italic*/ and */bold italic/*\n', ['strong', 'emphasis'], []],
    ['U-069', '{~old~>new~}\n', ['deletion'], ['addition']],
    ['U-101', '= Heading\n', ['section'], []],
    ['U-103', 'a. one\nb. two\n', ['bullet'], []],
    ['U-104', '::: > "T"\nquoted\n:::\n', ['keyword'], []],
    ['U-105', '```=html "T"\n<b>x</b>\n```\n', ['code'], []],
    ['U-106', ':: term\nmore term text\n: first description\n', ['title'], []],
    ['U-107', '| a | b |\n^ first\n^ second\n', ['caption_'], []],
    ['U-289', '{{ a.crv @shift:1 }}\n', ['meta'], []],
    ['CC-112', 'a\n%% #region x\nb', ['comment'], []],
    ['CC-893', '|=< a |\n', ['table-header'], ['table-alignment']],
    ['CC-894', '|={<} a |\n', ['table-header', 'table-alignment'], []],
    // Snippets (C2-B-236, C2-I-128, C2-B-237): a use is no include path.
    ['C2-B-236', '{$ver}: 0.2.3\n', ['punctuation', 'variable'], ['meta', 'string']],
    ['C2-I-128', 'Release {{ $ver }} of the tool.\n', ['template-variable', 'variable'], ['meta', 'string']],
    ['C2-B-237', '{{ $ver }}\n\nText with *strong*.\n', ['template-variable', 'variable', 'strong'], ['meta', 'string']],
    ['C2-B-201', '{{ path/a.crv }}\n', ['meta', 'string'], ['template-variable', 'variable']],
    ['C2-B-201-quoted', '{{ "a $ver.crv" }}\n', ['meta', 'string'], ['template-variable', 'variable']],
    ['C2-B-236-div', '::: note\n{$x}: y\n:::\n', ['keyword'], ['variable']],
    ['C2-I-128-escaped', 'a \\{{ $ver }} b\n', [], ['template-variable', 'variable', 'meta']],
    // A block use takes no attribute line (C2-B-096, carve#6896).
    ['C2-B-096', '{.x}\n{{ $name }}\n', ['template-variable'], ['attr']],
    ['C2-B-096-inline', '{.x}\n{{ $name }} tail\n', ['attr', 'template-variable'], []],
    // Leaf extension line and the 1 December extension name rules (carve#7274, carve#7271).
    ['C2-B-238', '::youtube[dQw4w9WgXcQ]{title="T" width=640}\n', ['function', 'attr'], []],
    ['C2-B-119', ':::note\nBody.\n:::\n', ['keyword'], []],
    ['C2-I-129', 'std::vec[0]\n', [], ['function']],
    ['C2-I-094', 'x :a-[x] y\n', [], ['function']],
    ['C2-B-typed-meta', 'Text.\n\n---yaml\nauthor: Ada\n---\n', ['meta'], []],
]

for (const [id, input, required, absent] of cases) {
    const output = hljs.highlight(input, { language: 'carve' }).value
    const scopes = new Set([...output.matchAll(/class="([^"]+)"/g)].flatMap(match => match[1].split(' ')))
    for (const scope of required) {
        assert.ok(scopes.has(`hljs-${scope}`) || scopes.has(scope), `${id}: missing ${scope}: ${output}`)
    }
    for (const scope of absent) {
        assert.ok(!scopes.has(`hljs-${scope}`) && !scopes.has(scope), `${id}: unexpected ${scope}: ${output}`)
    }
}

for (const [input, scope] of [
    ['***\n', 'meta'],
    ['{^sup^}', 'built_in'],
    ['{,sub,}', 'built_in'],
    ['{_under_}', 'emphasis'],
    ['{~strike~}', 'deletion'],
    ['{=mark=}', 'addition'],
]) {
    assert.ok(hljs.highlight(input, { language: 'carve' }).value.includes(`hljs-${scope}`))
}
assert.ok(!hljs.highlight('~~~js\nx\n~~~\n', { language: 'carve' }).value.includes('hljs-code'))

console.log(`${cases.length} Carve 0.2 inventory cases and 6 retained-form checks passed`)
