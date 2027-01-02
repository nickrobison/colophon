import { createStrykerConfig } from "@nickrobison/colophon-tools/config/stryker.config";
import { getChangedMutateFiles } from "@nickrobison/colophon-tools/mutation/changed-mutant";

// This package runs Vitest on the threads pool (see vitest.config.ts).
export default createStrykerConfig({
  pool: "threads",
  incremental: true,
  mutate: await getChangedMutateFiles(),
});
