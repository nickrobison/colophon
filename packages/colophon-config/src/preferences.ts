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
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return {};
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch (error) {
      console.warn("Stored preferences are not valid JSON.", error);
      return {};
    }
  }

  async write(values: Record<string, unknown>): Promise<void> {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }
}
