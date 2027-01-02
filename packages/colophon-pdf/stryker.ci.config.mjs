import { createStrykerConfig } from "@nickrobison/colophon-tools/config/stryker.config";
import { getChangedMutateFiles } from "@nickrobison/colophon-tools/mutation/changed-mutant";

export default createStrykerConfig({
  incremental: true,
  mutate: await getChangedMutateFiles(),
});
