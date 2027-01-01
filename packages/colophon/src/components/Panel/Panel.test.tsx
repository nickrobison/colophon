import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphPanel } from "./Panel";
describe("CphPanel", () => {
  it("renders heading, body and footer", () => {
    render(
      <CphPanel heading={<h2>Inquiry register</h2>} footer={<span>4 of 17</span>}>
        <p>Rows</p>
      </CphPanel>,
    );
    expect(screen.getByRole("heading", { name: "Inquiry register" })).toBeVisible();
    expect(screen.getByText("Rows")).toBeVisible();
    expect(screen.getByText("4 of 17")).toBeVisible();
  });
  it("omits description outside comfortable and eyebrow in dense", () => {
    const { rerender } = render(
      <CphProvider defaultDensity="compact">
        <CphPanel eyebrow="Corpus" heading={<h2>Title</h2>} description="Summary prose.">
          <p>Rows</p>
        </CphPanel>
      </CphProvider>,
    );
    expect(screen.getByText("Corpus")).toBeVisible();
    expect(screen.queryByText("Summary prose.")).toBeNull();
    rerender(
      <CphProvider defaultDensity="dense">
        <CphPanel eyebrow="Corpus" heading={<h2>Title</h2>} description="Summary prose.">
          <p>Rows</p>
        </CphPanel>
      </CphProvider>,
    );
    expect(screen.queryByText("Corpus")).toBeNull();
    expect(screen.queryByText("Summary prose.")).toBeNull();
    expect(screen.getByRole("heading", { name: "Title" })).toBeVisible();
  });

  it("renders description and actions slots", () => {
    const { container } = render(
      <CphPanel
        heading={<h2>Inquiry register</h2>}
        description="A working ledger of research."
        actions={<button type="button">View all</button>}
      >
        <p>Rows</p>
      </CphPanel>,
    );
    expect(screen.getByText("A working ledger of research.")).toBeVisible();
    expect(screen.getByRole("button", { name: "View all" })).toBeVisible();
    expect(container.querySelector(".cph-panel__description")).not.toBeNull();
    expect(container.querySelector(".cph-panel__actions")).not.toBeNull();
  });
});
