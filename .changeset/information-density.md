---
"@nickrobison/colophon": patch
"@nickrobison/colophon-config": patch
---

Make density modes convey information density, not just spacing: components conditionally render secondary content through density context instead of relying on CSS hiding, compact keeps primary content with a summary, dense keeps primary values/status/actions and a table-first register default. Under a config provider, density preferences flow through the `core` domain and persist via configured storage through the optional preferences hook.
