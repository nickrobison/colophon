import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import stylelint from "stylelint";

const { createPlugin, utils } = stylelint;

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// The Colophon library stylesheets. Classes defined in these files belong to
// the library; other stylesheets must not target them.
const libraryCssFiles = [
  "packages/colophon/src/components.css",
  "packages/colophon-forms/src/components.css",
  "packages/colophon-table/src/components.css",
  "packages/colophon-notifications/src/components.css",
  "packages/colophon-pdf/src/components.css",
].map((file) => path.resolve(path.join(repoRoot, file)));

const libraryClasses = new Set();
for (const file of libraryCssFiles) {
  if (!existsSync(file)) {
    throw new Error(
      `[colophon/no-cross-component-selector] Library stylesheet not found: ${path.relative(repoRoot, file)}`,
    );
  }
  // Strip block comments so class-like tokens in comments are not collected.
  const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const match of css.matchAll(/\.([A-Za-z_][A-Za-z0-9_-]*)/g)) {
    libraryClasses.add(match[1]);
  }
}

const ruleName = "colophon/no-cross-component-selector";
const ruleFunction = (_primary, _secondaryOptions, _context) => {
  return (root, result) => {
    const currentFile = root.source?.input?.file;
    const currentPath = currentFile === undefined ? undefined : path.resolve(currentFile);
    const isLibraryFile = currentPath !== undefined && libraryCssFiles.includes(currentPath);

    root.walkRules((ruleNode) => {
      // Library stylesheets may target their own classes.
      if (isLibraryFile) {
        return;
      }
      const selector = ruleNode.selector;
      const targetsLibraryClass = [...selector.matchAll(/\.([A-Za-z_][A-Za-z0-9_-]*)/g)].some(
        ([, className]) => libraryClasses.has(className),
      );
      if (targetsLibraryClass) {
        utils.report({
          ruleName,
          result,
          message: `Selector "${selector}" targets a class from another component's CSS block.`,
          node: ruleNode,
        });
      }
    });
  };
};
ruleFunction.ruleName = ruleName;

export default createPlugin(ruleName, ruleFunction);
