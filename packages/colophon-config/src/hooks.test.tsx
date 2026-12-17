import { render, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCphConfig, useCphConfigDomain, useCphPreferences, useOptionalCphConfig } from "./hooks";

function NoProviderProbe() {
  const config = useOptionalCphConfig();
  return <div data-testid="config">{config === null ? "null" : "present"}</div>;
}

describe("hooks outside provider", () => {
  it("useOptionalCphConfig returns null", () => {
    render(<NoProviderProbe />);
    expect(document.body.textContent).toContain("null");
  });

  it("useCphConfig throws", () => {
    expect(() => renderHook(() => useCphConfig())).toThrow(/within a CphConfigProvider/);
  });

  it("useCphConfigDomain throws", () => {
    expect(() => renderHook(() => useCphConfigDomain("table"))).toThrow(
      /within a CphConfigProvider/,
    );
  });

  it("useCphPreferences throws", () => {
    expect(() => renderHook(() => useCphPreferences())).toThrow(/within a CphConfigProvider/);
  });
});
