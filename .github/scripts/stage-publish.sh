#!/usr/bin/env bash
# Stage every publishable workspace package with npm's staged publishing.
#
# Runs inside the Release workflow's `stage` job with OIDC credentials
# (id-token: write). Staged versions are not publicly installable: the
# maintainer approves each one on npmjs.com (2FA) before it goes live, so
# this script defers proof-of-presence to a human rather than publishing
# directly. See https://docs.npmjs.com/cli/v11/commands/npm-stage.
#
# The script is idempotent: a package version that is already live on the
# registry is skipped, so re-running the job never double-stages.
set -euo pipefail

REGISTRY="${NPM_CONFIG_REGISTRY:-https://registry.npmjs.org}"
PACK_DIR="${RUNNER_TEMP:-/tmp}/packs"
mkdir -p "$PACK_DIR"

staged_any=0

for pkg_dir in packages/*; do
  manifest="$pkg_dir/package.json"
  [ -f "$manifest" ] || continue

  name=$(node -p "require('./$manifest').name")
  version=$(node -p "require('./$manifest').version")
  is_private=$(node -p "require('./$manifest').private || false")

  # Private packages (the workspace root is private, and it is filtered out
  # by the glob above, but this guards future additions).
  if [ "$is_private" = "true" ]; then
    echo "::notice::Skipping $name@$version (private package)"
    continue
  fi

  if npm view "$name@$version" version --registry "$REGISTRY" > /dev/null 2>&1; then
    echo "::notice::$name@$version is already live on $REGISTRY, skipping"
    continue
  fi

  echo "::group::Staging $name@$version"

  # pnpm pack rewrites workspace: dependency ranges into the real versions;
  # npm pack does not, so the tarball must be built with pnpm even though
  # staging itself goes through the npm CLI (which owns the OIDC exchange
  # and the staged-publish endpoint).
  tarball_name=$(cd "$pkg_dir" && pnpm pack --pack-destination "$PACK_DIR" | tail -n 1)
  tarball="$PACK_DIR/$tarball_name"

  npm stage publish "$tarball" --access public --provenance --registry "$REGISTRY"
  staged_any=1
  echo "::endgroup::"
done

if [ "$staged_any" -eq 0 ]; then
  echo "::notice::Nothing to stage: every workspace package version is already live."
fi