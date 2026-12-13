import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphSheet } from "./CphSheet";

describe("CphSheet", () => {
  it("renders nothing while closed", () => {
    const { container } = render(<CphSheet>Pane body</CphSheet>);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders children when open via isOpen", () => {
    render(<CphSheet isOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
  });

  it("opens uncontrolled from defaultOpen", () => {
    render(<CphSheet defaultOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
  });

  it("applies the sheet classes and className", () => {
    render(
      <CphSheet isOpen className="cph-test-extra">
        Pane body
      </CphSheet>,
    );
    const sheet = document.querySelector(".cph-sheet");
    expect(sheet).not.toBeNull();
    expect(sheet).toHaveClass("cph-sheet", "cph-sheet--right", "cph-test-extra");
  });
});
