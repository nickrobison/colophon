# AGENTS.md — @nickrobison/colophon-config

Before building or modifying anything here, read
[`../../docs/design-principles.md`](../../docs/design-principles.md), the
condensed design guidelines.

Most relevant sections for this package:

- **Theming** — the terracotta accent is fixed across apps; light/dark are
  runtime, role-based tokens. The plain/printed finish is a build-time
  configuration setting, never a runtime toggle.
- **Density modes** — components own content omission through density context;
  `core` config and preferences persist the active mode and merge sibling
  settings. Modes never change hierarchy, minimum text size, contrast, focus
  rings, motion timing, or depth levels.
- **Color** — token roles and the severity ladder; dark-tuned status values,
  not reused light hex values.
