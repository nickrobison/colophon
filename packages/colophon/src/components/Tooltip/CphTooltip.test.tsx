import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CphButton } from "../Button/CphButton";
import { CphTooltip } from "./CphTooltip";

interface TestProps {
  placement?: "top" | "bottom" | "left" | "right";
  className?: string;
  delay?: number;
}

function renderTooltip(props: TestProps = {}) {
  render(
    <CphTooltip content="Open the graph explorer" {...props}>
      <CphButton variant="icon" aria-label="Graph explorer">
        <span aria-hidden>◎</span>
      </CphButton>
    </CphTooltip>,
  );
  return screen.getByRole("button", { name: "Graph explorer" });
}

// React Aria only marks hover from a pointer modality, so move the pointer
// first to emulate a real mouse before entering the trigger.
function primePointer() {
  fireEvent.pointerMove(document.body);
}

describe("CphTooltip", () => {
  it("is hidden and does not describe the trigger initially", () => {
    const trigger = renderTooltip();
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });

  it("opens on hover and describes the trigger via aria-describedby", async () => {
    const trigger = renderTooltip();
    const user = userEvent.setup();
    primePointer();
    await user.hover(trigger);
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Open the graph explorer");
    expect(tooltip).toHaveClass("cph-tooltip");
    expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("opens on keyboard focus", async () => {
    renderTooltip();
    await userEvent.setup().tab();
    expect(await screen.findByRole("tooltip")).toBeDefined();
  });

  it("dismisses on Escape while keeping focus on the trigger", async () => {
    const trigger = renderTooltip();
    const user = userEvent.setup();
    await user.tab();
    await screen.findByRole("tooltip");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    expect(document.activeElement).toBe(trigger);
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });

  it("hides promptly on hover-out without a close delay", async () => {
    const trigger = renderTooltip();
    const user = userEvent.setup();
    primePointer();
    await user.hover(trigger);
    await screen.findByRole("tooltip");
    await user.unhover(trigger);
    // Well under React Aria's 500ms default close delay.
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull(), { timeout: 200 });
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });

  it("defaults to top placement", async () => {
    const trigger = renderTooltip();
    primePointer();
    await userEvent.setup().hover(trigger);
    expect(await screen.findByRole("tooltip")).toHaveAttribute("data-placement", "top");
  });

  it("positions against the requested placement", async () => {
    const trigger = renderTooltip({ placement: "bottom" });
    primePointer();
    await userEvent.setup().hover(trigger);
    expect(await screen.findByRole("tooltip")).toHaveAttribute("data-placement", "bottom");
  });

  it("positions left against the requested placement", async () => {
    const trigger = renderTooltip({ placement: "left" });
    primePointer();
    await userEvent.setup().hover(trigger);
    expect(await screen.findByRole("tooltip")).toHaveAttribute("data-placement", "left");
  });

  it("positions right against the requested placement", async () => {
    const trigger = renderTooltip({ placement: "right" });
    primePointer();
    await userEvent.setup().hover(trigger);
    expect(await screen.findByRole("tooltip")).toHaveAttribute("data-placement", "right");
  });

  it("merges consumer className into the bubble", async () => {
    const trigger = renderTooltip({ className: "custom-tooltip" });
    primePointer();
    await userEvent.setup().hover(trigger);
    expect(await screen.findByRole("tooltip")).toHaveClass("cph-tooltip", "custom-tooltip");
  });

  it("opens immediately when the delay is zero", async () => {
    const trigger = renderTooltip({ delay: 0 });
    primePointer();
    await userEvent.setup().hover(trigger);
    await waitFor(() => expect(screen.getByRole("tooltip")).toBeDefined());
  });
});
