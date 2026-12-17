import { accessibilityDomain, coreDomain, interactionDomain } from "@nickrobison/colophon";
import {
  CphConfigProvider,
  type CphConfigDomain,
  type CphConfigRegistry,
} from "@nickrobison/colophon-config";
import { render, screen } from "@testing-library/react";

import { tableDomain } from "../config/domains";
import { CphTableDensityProvider } from "./CphTableDensity";
import { resolveCphTableDensity, useCphTableDensity } from "./cphTableDensityContext";

function DensityProbe() {
  return <span data-testid="density-probe">{useCphTableDensity()}</span>;
}

describe("resolveCphTableDensity", () => {
  it("explicit density wins over context", () => {
    expect(resolveCphTableDensity("dense", "comfortable")).toBe("dense");
  });

  it("falls back to context density when explicit is undefined", () => {
    expect(resolveCphTableDensity(undefined, "comfortable")).toBe("comfortable");
  });

  it("falls back to compact spec default when both are undefined", () => {
    expect(resolveCphTableDensity(undefined, undefined)).toBe("compact");
  });
});

describe("CphTableDensityProvider", () => {
  it("defaults to compact without an explicit density", () => {
    render(
      <CphTableDensityProvider>
        <DensityProbe />
      </CphTableDensityProvider>,
    );
    expect(screen.getByTestId("density-probe")).toHaveTextContent("compact");
  });

  it("uses the resolved table config density as the default", () => {
    const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      core: coreDomain,
      accessibility: accessibilityDomain,
      interaction: interactionDomain,
      table: tableDomain,
    };
    render(
      <CphConfigProvider domains={domains} config={{ table: { density: "dense" } }}>
        <CphTableDensityProvider>
          <DensityProbe />
        </CphTableDensityProvider>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density-probe")).toHaveTextContent("dense");
  });

  it("explicit density prop wins over the resolved config", () => {
    const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      core: coreDomain,
      accessibility: accessibilityDomain,
      interaction: interactionDomain,
      table: tableDomain,
    };
    render(
      <CphConfigProvider domains={domains} config={{ table: { density: "dense" } }}>
        <CphTableDensityProvider density="compact">
          <DensityProbe />
        </CphTableDensityProvider>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density-probe")).toHaveTextContent("compact");
  });

  it("does not inherit core density from the config", () => {
    const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      core: coreDomain,
      accessibility: accessibilityDomain,
      interaction: interactionDomain,
      table: tableDomain,
    };
    render(
      <CphConfigProvider domains={domains} config={{ core: { density: "dense" } }}>
        <CphTableDensityProvider>
          <DensityProbe />
        </CphTableDensityProvider>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density-probe")).toHaveTextContent("compact");
  });

  it("provides an explicit density", () => {
    render(
      <CphTableDensityProvider density="dense">
        <DensityProbe />
      </CphTableDensityProvider>,
    );
    expect(screen.getByTestId("density-probe")).toHaveTextContent("dense");
  });

  it("nested providers inherit from the nearest table provider", () => {
    render(
      <CphTableDensityProvider density="dense">
        <CphTableDensityProvider>
          <DensityProbe />
        </CphTableDensityProvider>
      </CphTableDensityProvider>,
    );
    expect(screen.getByTestId("density-probe")).toHaveTextContent("dense");
  });
});
