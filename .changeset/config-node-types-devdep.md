---
"@nickrobison/colophon-config": patch
---

Move `@types/node` to devDependencies and remove the main-entry `process.env` type leak so browser consumers do not require Node types.
