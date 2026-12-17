/**
 * Storage contract for user preferences. Implementations hydrate the
 * provider on mount and receive writes on change.
 */
export interface CphPreferenceStorage {
  read(): Promise<Record<string, unknown>>;
  write(values: Record<string, unknown>): Promise<void>;
}

const STORAGE_KEY = "colophon.preferences";

/**
 * Built-in `localStorage` adapter for `CphPreferenceStorage`.
 */
export class CphLocalStorageAdapter implements CphPreferenceStorage {
  async read(): Promise<Record<string, unknown>> {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as Record<string, unknown>;
  }

  async write(values: Record<string, unknown>): Promise<void> {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }
}
