/**
 * Vendor the Carve highlight.js definition from `@markup-carve/carve-grammars`.
 *
 * WHY VENDOR RATHER THAN RE-EXPORT. This package exists so that a `<script>`
 * tag and a CDN URL work with no bundler:
 *
 *   <script src="https://unpkg.com/highlightjs-carve/src/languages/carve.js">
 *
 * A re-export cannot serve that - a CDN cannot resolve the bare specifier a
 * re-export would contain. The upstream file is already dependency-free UMD, so
 * the build copies it with the operator fixes below.
 *
 * WHY A COPY IS SAFE HERE. It is generated, never edited, and the inventory test checks the public grammar after sync.
 * So the copy cannot silently fall behind the dependency: the only way to change
 * it is to move the dependency and re-run `npm run sync`.
 *
 * WHY THE GRAMMAR FILE IS RESOLVED AND NOT `package.json`. The obvious spelling
 * is `require.resolve('@markup-carve/carve-grammars/package.json')`, and it
 * throws ERR_PACKAGE_PATH_NOT_EXPORTED on carve-grammars 0.1.4 - that subpath
 * was missing from its `exports` map (markup-carve/carve-grammars#287, fixed
 * after 0.1.4). Resolving the grammar subpath, which every version exports, and
 * walking up to the package root works on both sides of that fix.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

/** The vendored files, by name under both `highlightjs/` upstream and `src/languages/` here. */
export const FILES = ['carve.js', 'delimited.js']

/** The installed definition, resolved through the one subpath every version exports. */
export function grammarFile() {
    return require.resolve('@markup-carve/carve-grammars/highlightjs/carve.js')
}

/** An installed upstream file. Read by path: the package is ESM, so `require` of a `.js` is empty. */
export function upstreamFile(file) {
    return join(grammarsDir(), 'highlightjs', file)
}

/** The dependency's package root. Matched by name: `highlightjs/` can hold a `package.json` of its own. */
export function grammarsDir() {
    let dir = dirname(grammarFile())
    for (let i = 0; i < 5; i++) {
        const manifest = join(dir, 'package.json')
        if (existsSync(manifest) && JSON.parse(readFileSync(manifest, 'utf8')).name === '@markup-carve/carve-grammars') return dir
        dir = dirname(dir)
    }
    throw new Error('could not find the carve-grammars package root above ' + grammarFile())
}

export function upstreamVersion() {
    return JSON.parse(readFileSync(join(grammarsDir(), 'package.json'), 'utf8')).version
}

// Keep independent comparisons on either side of a refused shaft and before a deletion arrow.
function adaptOperators(source) {
    const replacements = [
        ['(?![-<>=!]*?-{4,}>)(?:[-<>=!]*?', '(?:[-<>=!]*?(?!(?<=----)>)'],
        ["[<>=!]{1,2}?(?=' + DELETE_ARROW_EDGE", "(?!(?:!=|<=|>=)(?![<>=!]))[<>=!]{1,2}?(?=' + DELETE_ARROW_EDGE"],
    ]
    for (const [pattern, replacement] of replacements) {
        if (!source.includes(pattern)) throw new Error('Missing operator rule: ' + pattern)
        source = source.replace(pattern, replacement)
    }
    return protectClosers(source)
}

// A greedy operator can consume the delimiter that starts a span closer.
// Constrain only the two affected contexts. Other spans can use either character.
function protectClosers(source) {
    const anchor = 'longArrowTextAtHighlightCloser, invalidAtHighlightCloser, terminalOperatorText, operatorTextAtHighlightCloser);'
    if (!source.includes(anchor)) throw new Error('Missing highlight closer rules')
    for (const rule of ['FORCED_HIGHLIGHT', 'DELETE', 'OPERATOR_TEXT_DELETE', 'TYPOGRAPHY', 'operatorTextAtHighlightCloser']) {
        if (!source.includes(`const ${rule} = `)) throw new Error('Missing operator rule: ' + rule)
    }
    return source.replace(anchor, () => anchor + String.raw`

    FORCED_HIGHLIGHT.contains.unshift({
        begin: /(?:(?<=\{=)=>(?:!=|<=|>=)|<->=)(?==\})/,
        relevance: 0,
    }, {
        begin: [/(?<![-<>=!])(?:-{4,}|={4,})>/, /-{2,}/, /(?:!=|<=|>=)(?==\})/],
        beginScope: { 2: 'literal', 3: 'literal' },
        relevance: 0,
    }, {
        className: 'literal',
        begin: /(?<=(?:\{=|[^-<>=!\\{])(?:<?(?:-{2,3}|={2,3})>|<?-{2,}(?!>)|<={2,3}))(?:!=|<=|>=)(?==\})/,
        relevance: 0,
    });
    for (const [span, delimiter, text] of [
        [FORCED_HIGHLIGHT, '=', operatorTextAtHighlightCloser],
        [DELETE, '-', OPERATOR_TEXT_DELETE],
    ]) {
        span.contains = span.contains.map((rule) => {
            if (rule !== text && rule !== TYPOGRAPHY) return rule;
            const begin = new RegExp('(?:' + rule.begin.source + ')(?!(?<=' + delimiter + ')\\})');
            return { ...rule, begin };
        });
    }`)
}

/** The vendored file: a provenance header plus the generated grammar. */
export function render(source = readFileSync(grammarFile(), 'utf8'), version = upstreamVersion(), file = 'carve.js') {
    const dependency = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
        .dependencies?.['@markup-carve/carve-grammars']
        ?? JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
            .devDependencies['@markup-carve/carve-grammars']
    const revision = dependency.match(/#([a-f0-9]{8,40})$/)?.[1]
    const adapt = file === 'carve.js'
    const header = [
        '// GENERATED FILE - DO NOT EDIT.',
        '//',
        ('// Vendored ' + (adapt ? 'with operator fixes' : 'verbatim') + ' from @markup-carve/carve-grammars')
            + (revision ? ' (unreleased source)' : '@' + version),
        '// (highlightjs/' + file + ') by scripts/sync.mjs. Edit the definition there,',
        '// release carve-grammars, then run: npm run sync',
        ...(revision ? ['// Source revision: ' + revision, '// Upstream package version: ' + version] : []),
        '',
    ].join('\n')
    return header + (adapt ? adaptOperators(source) : source)
}

export function target(file) {
    return join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'languages', file)
}

if (process.argv[1] && process.argv[1].endsWith('sync.mjs')) {
    for (const file of FILES) {
        writeFileSync(target(file), render(readFileSync(upstreamFile(file), 'utf8'), upstreamVersion(), file), 'utf8')
    }
    console.log('synced from @markup-carve/carve-grammars@' + upstreamVersion())
}
