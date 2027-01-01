import {
  CphConfigOverride,
  CphConfigProvider,
  useCphPreferences,
  type CphConfigDomain,
  type CphConfigRegistry,
} from "@nickrobison/colophon-config";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { accessibilityDomain, coreDomain, interactionDomain } from "../config/domains";
import { useCphDensity, useCphTheme } from "./cphContext";
import { CphProvider } from "./CphProvider";
function Probe() {
  const { theme, setTheme } = useCphTheme();
  return <button onClick={() => setTheme("dark")}>theme:{theme}</button>;
}

const allDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
  core: coreDomain,
  accessibility: accessibilityDomain,
  interaction: interactionDomain,
};

describe("CphProvider", () => {
  it("applies data-theme dark", async () => {
    const user = userEvent.setup();
    render(
      <CphProvider>
        <Probe />
      </CphProvider>,
    );
    await user.click(screen.getByRole("button"));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
  it("applies dense density", () => {
    render(
      <CphProvider defaultDensity="dense">
        <span>hi</span>
      </CphProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
  });
});

describe("CphProvider without a config provider (provider-less regression)", () => {
  it("keeps the builtin defaults", () => {
    render(
      <CphProvider>
        <span>hi</span>
      </CphProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "comfortable");
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "light");
  });
});

function PrefProbe() {
  const { setPreference } = useCphPreferences();
  return <button onClick={() => setPreference("core", { density: "compact" })}>set compact</button>;
}

function DensityProbe() {
  const { density, setDensity } = useCphDensity();
  const { current } = useCphPreferences();
  return (
    <>
      <div data-testid="density-preference">{current.core?.density ?? "none"}</div>
      <button onClick={() => setDensity("compact")}>density:{density}</button>
    </>
  );
}

describe("CphProvider with a config provider", () => {
  it("uses resolved core values as defaults", () => {
    render(
      <CphConfigProvider
        domains={allDomains}
        config={{ core: { density: "dense", theme: "dark" } }}
      >
        <CphProvider>
          <span>hi</span>
        </CphProvider>
      </CphConfigProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "dark");
  });

  it("explicit props win over resolved config", () => {
    render(
      <CphConfigProvider
        domains={allDomains}
        config={{ core: { density: "dense", theme: "dark" } }}
      >
        <CphProvider defaultDensity="comfortable" defaultTheme="light">
          <span>hi</span>
        </CphProvider>
      </CphConfigProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "comfortable");
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "light");
  });

  it("live-syncs when a preference changes (no explicit prop)", async () => {
    const user = userEvent.setup();
    render(
      <CphConfigProvider domains={allDomains}>
        <CphProvider>
          <PrefProbe />
        </CphProvider>
      </CphConfigProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "comfortable");
    await user.click(screen.getByRole("button", { name: "set compact" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "compact");
  });

  it("in-app setTheme overrides an explicit default prop", async () => {
    const user = userEvent.setup();
    render(
      <CphProvider defaultTheme="light">
        <Probe />
      </CphProvider>,
    );
    await user.click(screen.getByRole("button", { name: "theme:light" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "dark");
  });

  it("does not live-sync when an explicit prop is set", async () => {
    const user = userEvent.setup();
    render(
      <CphConfigProvider domains={allDomains}>
        <CphProvider defaultDensity="dense">
          <PrefProbe />
        </CphProvider>
      </CphConfigProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
    await user.click(screen.getByRole("button", { name: "set compact" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
  });

  it("writes context density changes through core preferences", async () => {
    const user = userEvent.setup();
    render(
      <CphConfigProvider domains={allDomains}>
        <CphProvider>
          <DensityProbe />
        </CphProvider>
      </CphConfigProvider>,
    );
    await user.click(screen.getByRole("button", { name: "density:comfortable" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "compact");
    expect(screen.getByTestId("density-preference")).toHaveTextContent("compact");
  });

  it("in-app density overrides a scoped config override and persists", async () => {
    const user = userEvent.setup();
    render(
      <CphConfigProvider domains={allDomains}>
        <CphConfigOverride domain="core" value={{ density: "dense" }}>
          <CphProvider>
            <DensityProbe />
          </CphProvider>
        </CphConfigOverride>
      </CphConfigProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
    await user.click(screen.getByRole("button", { name: "density:dense" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "compact");
    expect(screen.getByTestId("density-preference")).toHaveTextContent("compact");
  });

  it("in-app density overrides an explicit prop and writes the preference", async () => {
    const user = userEvent.setup();
    render(
      <CphConfigProvider domains={allDomains}>
        <CphProvider defaultDensity="dense">
          <DensityProbe />
        </CphProvider>
      </CphConfigProvider>,
    );
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
    await user.click(screen.getByRole("button", { name: "density:dense" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "compact");
    expect(screen.getByTestId("density-preference")).toHaveTextContent("compact");
  });
});
