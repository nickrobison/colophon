# Changesets

This repo uses [Changesets](https://github.com/changesets/changesets) to manage
versioning, changelogs, and npm releases for all publishable packages.

## Making a release

1. Add a changeset describing your change against the affected packages:

   ```sh
   pnpm changeset
   ```

   Commit the generated `.changeset/*.md` file with your PR.

2. When the PR merges to `master`, the release workflow opens a
   **Version Packages** PR that consumes pending changesets, bumps the (fixed,
   lockstep) versions, and updates each package's `CHANGELOG.md`.

3. Merging the Version Packages PR publishes all packages to npm from CI using
   [npm trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC —
   no npm token), pushes git tags, and creates GitHub releases with the
   changelog entries as release notes.

All packages release in lockstep: bumping any one of them bumps all six.
