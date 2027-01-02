import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { act, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { defineConfigDomain, type CphConfigDomain } from "./domain";
import { useCphConfig, useCphConfigDomain, useCphPreferences } from "./hooks";
import { CphLocalStorageAdapter, type CphPreferenceStorage } from "./preferences";
import { CphConfigProvider, CphConfigOverride } from "./provider";
import type { CphConfigRegistry } from "./registry";

const tableDomain = defineConfigDomain({
  name: "table",
  schema: z.object({ density: z.enum(["compact", "comfortable"]).default("comfortable") }),
  preferences: z.object({ density: z.enum(["compact", "comfortable"]).optional() }),
});

const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = { table: tableDomain };

function ConfigProviderWrapper({ children }: { children?: ReactNode }) {
  return <CphConfigProvider domains={domains}>{children}</CphConfigProvider>;
}

function ConfigProbe() {
  const config = useCphConfig();
  return <div data-testid="density">{config.table?.density ?? "none"}</div>;
}

function LayoutProbe() {
  const config = useCphConfig();
  return <div data-testid="layout">{JSON.stringify(config.table)}</div>;
}

function DomainProbe() {
  const density = useCphConfigDomain("table");
  return <div data-testid="domain-density">{density?.density ?? "none"}</div>;
}

function PreferenceProbe() {
  const { current, setPreference } = useCphPreferences();
  return (
    <div>
      <div data-testid="pref-density">{current.table?.density ?? "none"}</div>
      <button
        onClick={() => {
          setPreference("table", { density: "compact" });
        }}
      >
        set
      </button>
    </div>
  );
}

function PairProbe() {
  const { current, setPreference } = useCphPreferences();
  const setPairPreference = setPreference as (
    domain: "table",
    value: { density?: "compact" | "comfortable"; theme?: "light" | "dark" },
  ) => void;
  return (
    <div>
      <div data-testid="pair-preferences">{JSON.stringify(current.table)}</div>
      <button onClick={() => setPairPreference("table", { density: "compact" })}>density</button>
      <button onClick={() => setPairPreference("table", { theme: "dark" })}>theme</button>
      <button
        onClick={() => {
          setPairPreference("table", { density: "compact" });
          setPairPreference("table", { theme: "dark" });
        }}
      >
        both
      </button>
    </div>
  );
}

const pairDomain = defineConfigDomain({
  name: "table",
  schema: z.object({
    density: z.enum(["compact", "comfortable"]).default("comfortable"),
    theme: z.enum(["light", "dark"]).default("light"),
  }),
  preferences: z.object({
    density: z.enum(["compact", "comfortable"]).optional(),
    theme: z.enum(["light", "dark"]).optional(),
  }),
});
const pairDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = { table: pairDomain };

function renderPairProbe() {
  return render(
    <CphConfigProvider domains={pairDomains}>
      <PairProbe />
    </CphConfigProvider>,
  );
}

describe("CphConfigProvider", () => {
  it("applies schema defaults", () => {
    render(
      <CphConfigProvider domains={domains}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
  });

  it("applies app config", () => {
    render(
      <CphConfigProvider domains={domains} config={{ table: { density: "compact" } }}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
  });

  it("scoped override applies inside its scope only", () => {
    render(
      <CphConfigProvider domains={domains}>
        <div>
          <ConfigProbe />
          <CphConfigOverride domain="table" value={{ density: "compact" }}>
            <ConfigProbe />
          </CphConfigOverride>
        </div>
      </CphConfigProvider>,
    );
    const densities = screen.getAllByTestId("density");
    expect(densities[0]).toHaveTextContent("comfortable");
    expect(densities[1]).toHaveTextContent("compact");
  });

  it("nested scoped override preserves sibling keys", () => {
    const nestedDomain = defineConfigDomain({
      name: "table",
      schema: z.object({
        layout: z
          .object({
            density: z.enum(["compact", "comfortable"]).default("comfortable"),
            borders: z.boolean().default(true),
          })
          .default({ density: "comfortable", borders: true }),
      }),
    });
    const nestedDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: nestedDomain,
    };
    render(
      <CphConfigProvider domains={nestedDomains}>
        <CphConfigOverride
          domain="table"
          value={
            { layout: { density: "compact" } } as unknown as {
              readonly density: "compact" | "comfortable";
            }
          }
        >
          <LayoutProbe />
        </CphConfigOverride>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("layout")).toHaveTextContent(
      JSON.stringify({ layout: { density: "compact", borders: true } }),
    );
  });

  it("resolved config exposed via context is frozen", () => {
    const { result } = renderHook(() => useCphConfig(), { wrapper: ConfigProviderWrapper });
    expect(Object.isFrozen(result.current)).toBe(true);
  });

  it("useCphConfigDomain returns the resolved domain value", () => {
    render(
      <CphConfigProvider domains={domains}>
        <DomainProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("domain-density")).toHaveTextContent("comfortable");
  });

  it("setPreference writes a preference", () => {
    render(
      <CphConfigProvider domains={domains}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("pref-density")).toHaveTextContent("none");
    fireEvent.click(screen.getByRole("button", { name: "set" }));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("compact");
  });

  it("setPreference merges sibling preferences", () => {
    renderPairProbe();
    fireEvent.click(screen.getByRole("button", { name: "density" }));
    fireEvent.click(screen.getByRole("button", { name: "theme" }));
    expect(screen.getByTestId("pair-preferences")).toHaveTextContent(
      JSON.stringify({ density: "compact", theme: "dark" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "density" }));
    expect(screen.getByTestId("pair-preferences")).toHaveTextContent(
      JSON.stringify({ density: "compact", theme: "dark" }),
    );
  });

  it("preserves sibling preferences in batched writes", () => {
    renderPairProbe();
    fireEvent.click(screen.getByRole("button", { name: "both" }));
    expect(screen.getByTestId("pair-preferences")).toHaveTextContent(
      JSON.stringify({ density: "compact", theme: "dark" }),
    );
  });
});

class FakeStorage implements CphPreferenceStorage {
  values: Record<string, unknown> = {};

  async read() {
    return this.values;
  }

  async write(values: Record<string, unknown>) {
    this.values = values;
  }
}

describe("CphConfigProvider storage", () => {
  it("hydrates preferences from storage", async () => {
    const storage = new FakeStorage();
    storage.write({ table: { density: "compact" } }).then(() => {});
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("compact");
  });
});

describe("validation", () => {
  it("rejects invalid scoped override values", () => {
    expect(() =>
      render(
        <CphConfigProvider domains={domains}>
          <CphConfigOverride domain="table" value={{ density: "bogus" as never }}>
            <div />
          </CphConfigOverride>
        </CphConfigProvider>,
      ),
    ).toThrow(/table: density/);
  });

  it("setPreference rejects invalid values", () => {
    const { result } = renderHook(() => useCphPreferences(), {
      wrapper: ConfigProviderWrapper,
    });
    expect(() => result.current.setPreference("table", { density: "bogus" as never })).toThrow(
      /table: density/,
    );
  });
});

async function renderWithStoredJson(raw: string) {
  window.localStorage.setItem("colophon.preferences", raw);
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  render(
    <CphConfigProvider domains={domains} storage={new CphLocalStorageAdapter()}>
      <ConfigProbe />
    </CphConfigProvider>,
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  window.localStorage.clear();
  return warn;
}

describe("storage behaviors", () => {
  it("persists preference writes via storage", async () => {
    const storage = new FakeStorage();
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(screen.getByRole("button", { name: "set" }));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("compact");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(storage.values).toEqual({ table: { density: "compact" } });
  });

  it("warns and skips invalid stored preference", async () => {
    const storage = new FakeStorage();
    storage.values = { table: { density: "bogus" } };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("none");
    expect(warn).toHaveBeenCalledWith(
      'Invalid stored preference for domain "table":',
      expect.stringContaining("table: density"),
    );
    warn.mockRestore();
  });

  it("falls back to defaults for malformed JSON via CphLocalStorageAdapter", async () => {
    const warn = await renderWithStoredJson("not json");
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("falls back to defaults for non-object stored JSON via CphLocalStorageAdapter", async () => {
    const warn = await renderWithStoredJson("null");
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("hydrates a valid stored preference object", async () => {
    const warn = await renderWithStoredJson('{"table":{"density":"compact"}}');
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("ignores non-object values returned by custom storage", async () => {
    const storage: CphPreferenceStorage = {
      read: async () => null as unknown as Record<string, unknown>,
      write: async () => {},
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("warns when CphConfigOverride is used outside a provider", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CphConfigOverride domain="table" value={{ density: "compact" }}>
        <div />
      </CphConfigOverride>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("outside a CphConfigProvider"));
    warn.mockRestore();
  });
});

function deferredStorage() {
  let resolveRead!: (values: Record<string, unknown>) => void;
  const promise = new Promise<Record<string, unknown>>((resolve) => {
    resolveRead = resolve;
  });
  const storage: CphPreferenceStorage = {
    read: () => promise,
    write: async () => {},
  };
  return { storage, resolveRead };
}

describe("hydration merge", () => {
  it("preserves a preference written before storage read resolves", async () => {
    const { storage, resolveRead } = deferredStorage();
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(screen.getByRole("button", { name: "set" }));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("compact");
    resolveRead({});
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("compact");
  });
});

describe("storage failures", () => {
  it("logs and continues when storage read rejects", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const storage: CphPreferenceStorage = {
      read: () => Promise.reject(new Error("read failed")),
      write: async () => {},
    };
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(consoleError).toHaveBeenCalledWith(
      "Failed to read stored preferences.",
      expect.any(Error),
    );
    consoleError.mockRestore();
  });

  it("writes preferences after a rejected storage read once a preference is set", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const storage: CphPreferenceStorage = {
      read: () => Promise.reject(new Error("read failed")),
      write: vi.fn(async () => {}),
    };
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(screen.getByRole("button", { name: "set" }));
    expect(storage.write).toHaveBeenCalledWith({ table: { density: "compact" } });
    consoleError.mockRestore();
  });
});

describe("setPreference domain without preferences", () => {
  it("throws when the domain declares no preferences", () => {
    const noPrefTableDomain = defineConfigDomain({ name: "table", schema: z.object({}) });
    const noPrefDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: noPrefTableDomain,
    };
    function NoPrefWrapper({ children }: { children?: ReactNode }) {
      return <CphConfigProvider domains={noPrefDomains}>{children}</CphConfigProvider>;
    }
    const { result } = renderHook(() => useCphPreferences(), { wrapper: NoPrefWrapper });
    expect(() => result.current.setPreference("table", {})).toThrow(
      /Domain "table" declares no preferences/,
    );
  });

  it("uses the current domains when setPreference is called", () => {
    const noPrefTableDomain = defineConfigDomain({ name: "table", schema: z.object({}) });
    const noPrefDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: noPrefTableDomain,
    };
    const onReady = vi.fn();
    function Probe() {
      const { setPreference } = useCphPreferences();
      onReady(setPreference);
      return null;
    }
    const view = render(
      <CphConfigProvider domains={domains}>
        <Probe />
      </CphConfigProvider>,
    );
    view.rerender(
      <CphConfigProvider domains={noPrefDomains}>
        <Probe />
      </CphConfigProvider>,
    );
    const setPreference = onReady.mock.calls.at(-1)?.[0] as (
      domain: "table",
      value: unknown,
    ) => void;
    expect(() => setPreference("table", undefined)).toThrow(
      /Domain "table" declares no preferences/,
    );
  });
});

describe("CphConfigOverride updates", () => {
  it("recomputes the scoped override when the override value changes", () => {
    const { rerender } = render(
      <CphConfigProvider domains={domains}>
        <CphConfigOverride domain="table" value={{ density: "compact" }}>
          <ConfigProbe />
        </CphConfigOverride>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
    rerender(
      <CphConfigProvider domains={domains}>
        <CphConfigOverride domain="table" value={{ density: "comfortable" }}>
          <ConfigProbe />
        </CphConfigOverride>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
  });
});

describe("CphConfigOverride outside a provider", () => {
  it("does not warn in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CphConfigOverride domain="table" value={{ density: "compact" }}>
        <div />
      </CphConfigOverride>,
    );
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    vi.unstubAllEnvs();
  });
});

describe("provider persistence gating", () => {
  it("does not write preferences before the storage read resolves", async () => {
    const storage: CphPreferenceStorage = {
      read: () => new Promise<Record<string, unknown>>(() => {}),
      write: vi.fn(async () => {}),
    };
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(storage.write).not.toHaveBeenCalled();
  });

  it("ignores stored values from a replaced storage", async () => {
    let resolveA!: (values: Record<string, unknown>) => void;
    const storageA: CphPreferenceStorage = {
      read: () =>
        new Promise<Record<string, unknown>>((resolve) => {
          resolveA = resolve;
        }),
      write: vi.fn(async () => {}),
    };
    const storageB: CphPreferenceStorage = {
      read: async () => ({}),
      write: vi.fn(async () => {}),
    };
    const view = render(
      <CphConfigProvider domains={domains} storage={storageA}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    view.rerender(
      <CphConfigProvider domains={domains} storage={storageB}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    resolveA({ table: { density: "compact" } });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
  });

  it("hydrates after a non-object storage read so later writes persist", async () => {
    const storage: CphPreferenceStorage = {
      read: async () => null as unknown as Record<string, unknown>,
      write: vi.fn(async () => {}),
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <PreferenceProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(warn).toHaveBeenCalledWith(
      "Stored preferences must be a JSON object; ignoring stored values.",
    );
    expect(screen.getByTestId("pref-density")).toHaveTextContent("none");
    fireEvent.click(screen.getByRole("button", { name: "set" }));
    expect(screen.getByTestId("pref-density")).toHaveTextContent("compact");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(storage.write).toHaveBeenCalledWith({ table: { density: "compact" } });
    warn.mockRestore();
  });

  it("skips stored values that are not objects for domains with preferences", async () => {
    const storage: CphPreferenceStorage = {
      read: async () => ({ table: "oops" }),
      write: vi.fn(async () => {}),
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(warn).not.toHaveBeenCalled();
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
    warn.mockRestore();
  });

  it("ignores stored values for domains without a preferences schema", async () => {
    const noPrefTableDomain = defineConfigDomain({ name: "table", schema: z.object({}) });
    const noPrefDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: noPrefTableDomain,
    };
    const storage: CphPreferenceStorage = {
      read: async () => ({ table: { density: "compact" } }),
      write: vi.fn(async () => {}),
    };
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <CphConfigProvider domains={noPrefDomains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(consoleError).not.toHaveBeenCalledWith(
      "Failed to read stored preferences.",
      expect.any(Error),
    );
    expect(screen.getByTestId("density")).toHaveTextContent("none");
    consoleError.mockRestore();
  });

  it("rehydrates when the storage prop changes", async () => {
    const storageA: CphPreferenceStorage = {
      read: async () => ({}),
      write: vi.fn(async () => {}),
    };
    const storageB: CphPreferenceStorage = {
      read: async () => ({ table: { density: "compact" } }),
      write: vi.fn(async () => {}),
    };
    const view = render(
      <CphConfigProvider domains={domains} storage={storageA}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    view.rerender(
      <CphConfigProvider domains={domains} storage={storageB}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
  });

  it("recomputes the resolved config when the config prop changes", () => {
    const view = render(
      <CphConfigProvider domains={domains} config={{ table: { density: "compact" } }}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
    view.rerender(
      <CphConfigProvider domains={domains} config={{ table: { density: "comfortable" } }}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
  });

  it("does not persist after the storage prop is removed", async () => {
    const storage: CphPreferenceStorage = {
      read: async () => ({ table: { density: "compact" } }),
      write: vi.fn(async () => {}),
    };
    const view = render(
      <CphConfigProvider domains={domains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(storage.write).toHaveBeenCalledWith({ table: { density: "compact" } });
    view.rerender(
      <CphConfigProvider domains={domains}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
  });

  it("logs when persisting preferences fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const storage: CphPreferenceStorage = {
      read: async () => ({}),
      write: () => Promise.reject(new Error("write failed")),
    };
    render(
      <CphConfigProvider domains={domains} storage={storage}>
        <ConfigProbe />
      </CphConfigProvider>,
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(consoleError).toHaveBeenCalledWith("Failed to write preferences.", expect.any(Error));
    consoleError.mockRestore();
  });
});

describe("preference freezing", () => {
  const nestedPrefsDomain = defineConfigDomain({
    name: "table",
    schema: z.object({
      layout: z
        .object({ density: z.enum(["compact", "comfortable"]).default("compact") })
        .default({ density: "compact" }),
    }),
    preferences: z.object({
      layout: z.object({ density: z.enum(["compact", "comfortable"]).optional() }),
    }),
  });
  const nestedPrefsDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
    table: nestedPrefsDomain,
  };

  it("freezes preference values set via setPreference", () => {
    const { result } = renderHook(() => useCphPreferences(), {
      wrapper: ConfigProviderWrapper,
    });
    act(() => {
      result.current.setPreference("table", { density: "compact" });
    });
    expect(Object.isFrozen(result.current.current.table)).toBe(true);
  });

  it("deep-freezes nested preference values set via setPreference", () => {
    const { result } = renderHook(() => useCphPreferences(), {
      wrapper: ({ children }: { children?: ReactNode }) => (
        <CphConfigProvider domains={nestedPrefsDomains}>{children}</CphConfigProvider>
      ),
    });
    act(() => {
      result.current.setPreference("table", { layout: { density: "compact" } } as never);
    });
    const tableValue = result.current.current.table as unknown as {
      layout: { density: string };
    };
    expect(tableValue.layout).toBeDefined();
    expect(Object.isFrozen(tableValue.layout)).toBe(true);
  });

  it("freezes hydrated preference values", async () => {
    const storage: CphPreferenceStorage = {
      read: async () => ({ table: { density: "compact" } }),
      write: vi.fn(async () => {}),
    };
    const wrapper = ({ children }: { children?: ReactNode }) => (
      <CphConfigProvider domains={domains} storage={storage}>
        {children}
      </CphConfigProvider>
    );
    const { result } = renderHook(() => useCphPreferences(), { wrapper });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(Object.isFrozen(result.current.current.table)).toBe(true);
  });

  it("deep-freezes hydrated nested preference values", async () => {
    const storage: CphPreferenceStorage = {
      read: async () => ({ table: { layout: { density: "compact" } } }),
      write: vi.fn(async () => {}),
    };
    const wrapper = ({ children }: { children?: ReactNode }) => (
      <CphConfigProvider domains={nestedPrefsDomains} storage={storage}>
        {children}
      </CphConfigProvider>
    );
    const { result } = renderHook(() => useCphPreferences(), { wrapper });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const tableValue = result.current.current.table as unknown as {
      layout: { density: string };
    };
    expect(tableValue.layout).toBeDefined();
    expect(Object.isFrozen(tableValue.layout)).toBe(true);
  });
});
