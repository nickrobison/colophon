import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphFieldNote } from "./FieldNote";
describe("CphFieldNote", () => {
  it("renders quote and caption", () => {
    render(<CphFieldNote quote="Knowledge is a network." caption="Research principle" />);
    expect(screen.getByText("Knowledge is a network.")).toBeVisible();
    expect(screen.getByText("Research principle")).toBeVisible();
  });

  it("renders the default index when none is provided", () => {
    const { container } = render(<CphFieldNote quote="Knowledge is a network." />);
    expect(container.querySelector(".cph-field-note__index")?.textContent).toBe("Nº 04");
  });

  it("does not render a caption element when caption is omitted", () => {
    const { container } = render(<CphFieldNote quote="Knowledge is a network." />);
    expect(container.querySelector("small")).toBeNull();
  });
});
