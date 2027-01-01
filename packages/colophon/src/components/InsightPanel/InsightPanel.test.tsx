import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CphInsightPanel } from "./InsightPanel";
describe("CphInsightPanel", () => {
  it("renders the default eyebrow when none is provided", () => {
    const { container } = render(
      <CphInsightPanel title="An emerging connection">
        <p>Body</p>
      </CphInsightPanel>,
    );
    expect(container.querySelector(".cph-insight__folio")?.textContent).toBe("FIELD NOTE · 017");
  });
  it("reveals evidence brief on action and exposes disclosure state", async () => {
    const user = userEvent.setup();
    render(
      <CphInsightPanel title="An emerging connection" brief="16 citations share vocabulary.">
        <p>Body</p>
      </CphInsightPanel>,
    );
    expect(screen.queryByText("16 citations share vocabulary.")).toBeNull();
    const button = screen.getByRole("button", { name: /Examine/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.click(button);
    expect(screen.getByText("16 citations share vocabulary.")).toBeVisible();
    expect(button).toHaveAttribute("aria-expanded", "true");
    const disclosure = screen.getByText("Evidence brief").parentElement;
    expect(button).toHaveAttribute("aria-controls", disclosure?.id);
  });

  it("renders a connection row and spark icon", () => {
    const { container } = render(
      <CphInsightPanel
        title="Connection"
        connection={{ from: "Epistemology", to: "Political economy" }}
      >
        <p>Body</p>
      </CphInsightPanel>,
    );
    expect(screen.getByText("Epistemology")).toBeVisible();
    expect(screen.getByText("Political economy")).toBeVisible();
    expect(container.querySelector(".cph-insight__connection i")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(container.querySelector(".cph-insight__icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("overrides the brief action labels and the brief heading", async () => {
    const user = userEvent.setup();
    render(
      <CphInsightPanel
        title="An emerging connection"
        brief="16 citations share vocabulary."
        actionLabel="Study connections"
        briefCloseLabel="Collapse brief"
        briefHeading="Findings"
      >
        <p>Body</p>
      </CphInsightPanel>,
    );
    const button = screen.getByRole("button", { name: "Study connections" });
    await user.click(button);
    expect(screen.getByText("Findings")).toBeVisible();
    expect(screen.getByRole("button", { name: "Collapse brief" })).toBeVisible();
  });

  it("uses the default brief action labels and heading", async () => {
    const user = userEvent.setup();
    render(
      <CphInsightPanel title="An emerging connection" brief="16 citations share vocabulary.">
        <p>Body</p>
      </CphInsightPanel>,
    );
    const button = screen.getByRole("button", { name: "Examine connections" });
    await user.click(button);
    expect(screen.getByText("Evidence brief")).toBeVisible();
    expect(screen.getByRole("button", { name: "Close evidence brief" })).toBeVisible();
  });

  it("uses the default aside name and accepts a label override", () => {
    const { rerender } = render(
      <CphInsightPanel title="A">
        <p>Body</p>
      </CphInsightPanel>,
    );
    expect(screen.getByRole("complementary", { name: "Insight panel" })).toBeVisible();
    // Without a brief there is nothing to disclose, so the action is not rendered.
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <CphInsightPanel label="Related evidence" title="A">
        <p>Body</p>
      </CphInsightPanel>,
    );
    expect(screen.getByRole("complementary", { name: "Related evidence" })).toBeVisible();
  });
});
