# Development

Install dependencies with `npm ci`, run `npm run sync` when the pinned carve-grammars revision changes, and run `npm test`. The sync adds operator fixes to the grammar and stops when a rule they change is missing. The source file is vendored for classic script consumers. The package's root ESM entry and UMD source both expose the same Carve 0.2 grammar.
