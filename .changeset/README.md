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

3. Merging the Version Packages PR **stages** every package on npm from CI
   using [npm staged publishing](https://docs.npmjs.com/cli/v11/commands/npm-stage)
   via [trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC —
   no npm token, no 2FA needed for staging). Staged versions are not publicly
   installable yet.

4. Approve each staged package on npmjs.com (Packages → … → Staged, 2FA
   required). Then run the **Release → Finalize Release** workflow from the
   Actions tab: it verifies every version is live, pushes the
   `<name>@<version>` git tags, and creates GitHub releases with the
   changelog entries as release notes.

All packages release in lockstep: bumping any one of them bumps all six.
