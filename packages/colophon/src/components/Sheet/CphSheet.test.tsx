import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CphSheet } from "./CphSheet";

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);

describe("CphSheet", () => {
  it("renders nothing while closed", () => {
    const { container } = render(<CphSheet>Pane body</CphSheet>);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders children when open via isOpen", () => {
    render(<CphSheet isOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
  });

  it("renders children with defaultOpen", () => {
    render(<CphSheet defaultOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
  });

  it("applies the className to the content wrapper", () => {
    render(
      <CphSheet isOpen className="cph-sheet-pane">
        Pane body
      </CphSheet>,
    );
    expect(document.querySelector(".cph-sheet-pane")).not.toBeNull();
  });
});
