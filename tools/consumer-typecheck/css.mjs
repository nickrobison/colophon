export const CANONICAL_LAYER_ORDER = ["properties", "theme", "base", "components", "utilities"];

const REQUIRED_PACKED_FEATURES = [
  ".cph-badge",
  ".cph-calendar",
  ".cph-date-picker",
  ".cph-date-range-picker",
  ".cph-datetime-section",
  ".cph-field",
  ".cph-table-root",
  ".cph-time-field",
  ".cph-toast",
  ".cph-pdf-viewer",
  ".gap-cph-3",
  ".border-l-\\[3px\\]",
  ".duration-cph-sm",
  "--cph-paper:",
];

export function findCascadeOrderErrors(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const layers = [];
  for (const match of withoutComments.matchAll(/@layer\s+([^{;]+?)\s*([;{])/g)) {
    for (const name of match[1].split(",")) {
      const layer = name.trim().split(".")[0];
      if (layer.length > 0 && !layers.includes(layer)) {
        layers.push(layer);
      }
    }
  }
  const expected = CANONICAL_LAYER_ORDER.join(", ");
  const found = layers.join(", ");
  if (found !== expected) {
    return [`expected layer order ${expected}, found ${found || "none"}`];
  }
  return [];
}

export function findPackedFeatureErrors(css) {
  return REQUIRED_PACKED_FEATURES.filter((feature) => !css.includes(feature)).map(
    (feature) => `missing packed CSS feature ${feature}`,
  );
}

export function findUncompiledTailwindDirectiveErrors(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...withoutComments.matchAll(/@(source|reference|import)\b/g)].map(
    (match) => `uncompiled Tailwind directive ${match[0]}`,
  );
}
