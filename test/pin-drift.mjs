import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { FILES, render, target, upstreamFile, upstreamVersion } from '../scripts/sync.mjs'

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
assert.ok(packageJson.devDependencies['@markup-carve/carve-grammars'])
assert.equal(packageJson.dependencies?.['@markup-carve/carve-grammars'], undefined,
    'the vendored grammar must not fetch GitHub during consumer installs')

for (const file of FILES) {
    assert.equal(readFileSync(target(file), 'utf8'),
        render(readFileSync(upstreamFile(file), 'utf8'), upstreamVersion(), file),
        `src/languages/${file} differs from the pinned carve-grammars source`)
}
const source = readFileSync(upstreamFile('carve.js'), 'utf8')
for (const rule of ['OPERATOR_TEXT_DELETE', 'TYPOGRAPHY']) {
    assert.throws(() => render(source.replaceAll(rule, 'RENAMED')), new RegExp(`Missing operator rule: ${rule}$`))
}
console.log(`${FILES.length} pinned grammar files match carve-grammars`)
