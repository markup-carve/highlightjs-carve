/** Evaluated before `delimited.js`, so its script-tag registration finds no global highlight.js. */
export const host = globalThis.hljs

if (host) globalThis.hljs = undefined
