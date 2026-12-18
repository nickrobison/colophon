/**
 * Registry of config domains. Packages extend this interface via TypeScript
 * module augmentation so they can register domains without importing the
 * config package from their domain definitions.
 */
export interface CphConfigRegistry {}
