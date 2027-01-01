import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCphDensity, useCphTheme } from "./cphContext";
import { CphProvider } from "./CphProvider";

function DensityProbe() {
  const { density, setDensity } = useCphDensity();
  return <button onClick={() => setDensity("compact")}>density:{density}</button>;
}

function ThemeProbe() {
  const { theme } = useCphTheme();
  return <span>theme:{theme}</span>;
}

function BadComponent() {
  useCphDensity();
  return null;
}

describe("cphContext", () => {
  it("useCphTheme returns the default theme outside a provider", () => {
    render(<ThemeProbe />);
    expect(screen.getByText("theme:light")).toBeInTheDocument();
  });

  it("useCphDensity throws outside a provider", () => {
    expect(() => render(<BadComponent />)).toThrow(
      "useCphDensity must be used inside <CphProvider>.",
    );
  });

  it("useCphDensity returns the density inside a provider", async () => {
    render(
      <CphProvider defaultDensity="dense">
        <DensityProbe />
      </CphProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("density:dense");
  });
});
