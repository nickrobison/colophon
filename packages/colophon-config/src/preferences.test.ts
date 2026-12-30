import { afterEach, describe, expect, it, vi } from "vitest";

import { CphLocalStorageAdapter } from "./preferences";

const STORAGE_KEY = "colophon.preferences";

describe("CphLocalStorageAdapter.read", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("returns an empty record when nothing is stored", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(new CphLocalStorageAdapter().read()).resolves.toEqual({});
    expect(warn).not.toHaveBeenCalled();
  });

  it("warns and returns an empty record for non-object stored JSON", async () => {
    window.localStorage.setItem(STORAGE_KEY, "null");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(new CphLocalStorageAdapter().read()).resolves.toEqual({});
    expect(warn).toHaveBeenCalledWith("Stored preferences must be a JSON object.");
  });

  it("warns and returns an empty record for invalid JSON", async () => {
    window.localStorage.setItem(STORAGE_KEY, "not json");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(new CphLocalStorageAdapter().read()).resolves.toEqual({});
    expect(warn).toHaveBeenCalledWith("Stored preferences are not valid JSON.", expect.any(Error));
  });

  it("returns parsed stored values", async () => {
    window.localStorage.setItem(STORAGE_KEY, '{"table":{"density":"compact"}}');
    const values = await new CphLocalStorageAdapter().read();
    expect(values).toEqual({ table: { density: "compact" } });
  });
});

describe("CphLocalStorageAdapter.write", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("stores values under the preference storage key", async () => {
    const adapter = new CphLocalStorageAdapter();
    await adapter.write({ table: { density: "compact" } });
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('{"table":{"density":"compact"}}');
  });
});
