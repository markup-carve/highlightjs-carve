/** Evaluated before `delimited.js`, whose script-tag registration replaces these languages. */
const host = globalThis.hljs
const restore = []

for (const name of ['csv', 'tsv']) {
    const definition = typeof host?.getLanguage === 'function' && host.getLanguage(name)?.rawDefinition
    if (definition) restore.push(() => host.registerLanguage(name, definition))
}

/** Puts the application's own languages back, once. */
export function restoreRegistered() {
    for (const register of restore.splice(0)) register()
}
