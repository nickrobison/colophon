#!/usr/bin/env bash
# Finalize a release whose packages are approved and live on npm.
#
# Run via workflow_dispatch AFTER approving every staged package on
# npmjs.com. For each publishable workspace package it verifies the
# manifest version is actually live on the registry (refusing to run if
# any staged version is still pending approval), then pushes the release
# git tag and creates a GitHub release with the package's changelog
# entry.
set -euo pipefail

REGISTRY="${NPM_CONFIG_REGISTRY:-https://registry.npmjs.org}"
REPO="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is not set}"
SHA="${GITHUB_SHA:?GITHUB_SHA is not set}"

verify_all_live() {
  local pending=0
  for pkg_dir in packages/*; do
    manifest="$pkg_dir/package.json"
    [ -f "$manifest" ] || continue
    name=$(node -p "require('./$manifest').name")
    version=$(node -p "require('./$manifest').version")
    if [ "$(node -p "require('./$manifest').private || false")" = "true" ]; then
      continue
    fi
    if [ "$(npm view "$name@$version" version --registry "$REGISTRY" 2>/dev/null)" != "$version" ]; then
      echo "::error::$name@$version is not live on $REGISTRY yet. Approve the staged package on npmjs.com first."
      pending=$((pending + 1))
    fi
  done
  if [ "$pending" -gt 0 ]; then
    echo "::error::$pending package(s) still pending approval; refusing to tag or create releases."
    exit 1
  fi
}

verify_all_live

for pkg_dir in packages/*; do
  manifest="$pkg_dir/package.json"
  [ -f "$manifest" ] || continue
  name=$(node -p "require('./$manifest').name")
  version=$(node -p "require('./$manifest').version")
  if [ "$(node -p "require('./$manifest').private || false")" = "true" ]; then
    continue
  fi

  # Changesets release tag convention: <name>@<version>.
  tag="$name@$version"
  if git ls-remote --tags origin "refs/tags/$tag" | grep -q .; then
    echo "::notice::Tag $tag already exists, skipping"
    continue
  fi

  changelog="$pkg_dir/CHANGELOG.md"
  if [ ! -f "$changelog" ]; then
    echo "::error::Missing changelog for $name@$version at $changelog"
    exit 1
  fi
  # Take the first '## <version>' section (changesets writes the newest
  # entry at the top).
  notes_file=$(mktemp)
  awk 'seen && /^## /{exit} /^## /{seen=1} seen' "$changelog" > "$notes_file"

  gh api --method POST "repos/$REPO/git/refs" -f ref="refs/tags/$tag" -f sha="$SHA"
  gh release create "$tag" --target "$SHA" --repo "$REPO" \
    --title "$name@$version" --notes-file "$notes_file"
  rm -f "$notes_file"

  echo "Released $name@$version (tag $tag)"
done