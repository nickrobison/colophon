import { createStrykerConfig } from "@nickrobison/colophon-tools/config/stryker.config";

// This package runs Vitest on the threads pool (see vitest.config.ts).
export default createStrykerConfig({ pool: "threads", incremental: true });
