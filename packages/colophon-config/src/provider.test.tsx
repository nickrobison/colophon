import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { defineConfigDomain, type CphConfigDomain } from "./domain";
import { useCphConfig, useCphPreferences } from "./hooks";
import type { CphPreferenceStorage } from "./preferences";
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

type TableDensity = { density?: "compact" | "comfortable" };

function ConfigProbe() {
  const config = useCphConfig();
  const table = config.table as TableDensity | undefined;
  return <div data-testid="density">{table?.density ?? "none"}</div>;
}

function PreferenceProbe() {
  const { current, setPreference } = useCphPreferences();
  const table = (current.table ?? {}) as TableDensity;
  return (
    <div>
      <div data-testid="pref-density">{table?.density ?? "none"}</div>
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
});

class FakeStorage implements CphPreferenceStorage {
  private values: Record<string, unknown> = {};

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
