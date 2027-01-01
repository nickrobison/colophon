import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphRule } from "./CphRule";
describe("CphRule", () => {
  it("renders a semantic horizontal rule", () => {
    const { container } = render(<CphRule aria-label="Section divider" />);
    const hr = container.querySelector("hr");
    expect(hr).toBeVisible();
    expect(hr?.getAttribute("role")).toBeNull();
    expect(hr?.getAttribute("aria-label")).toBe("Section divider");
  });
  it("applies the strong variant", () => {
    const { container } = render(<CphRule strong />);
    const rule = container.querySelector(".cph-rule");
    expect(rule?.classList.contains("cph-rule--strong")).toBe(true);
  });
  it("applies the inset variant", () => {
    const { container } = render(<CphRule inset />);
    const rule = container.querySelector(".cph-rule");
    expect(rule?.classList.contains("cph-rule--inset")).toBe(true);
  });
  it("applies the strong and inset variants together", () => {
    const { container } = render(<CphRule strong inset />);
    const rule = container.querySelector(".cph-rule");
    expect(rule?.classList.contains("cph-rule--strong")).toBe(true);
    expect(rule?.classList.contains("cph-rule--inset")).toBe(true);
  });
  it("omits variant classes when not set", () => {
    const { container } = render(<CphRule />);
    const rule = container.querySelector(".cph-rule");
    expect(rule?.classList).not.toContain("cph-rule--strong");
    expect(rule?.classList).not.toContain("cph-rule--inset");
  });
  it("forwards a className", () => {
    const { container } = render(<CphRule className="cph-test-custom-rule" />);
    expect(container.querySelector(".cph-rule.cph-test-custom-rule")).not.toBeNull();
  });

  it("keeps the base class only when no className is provided", () => {
    const { container } = render(<CphRule />);
    expect(container.querySelector("hr")?.className).toBe("cph-rule");
  });
});
