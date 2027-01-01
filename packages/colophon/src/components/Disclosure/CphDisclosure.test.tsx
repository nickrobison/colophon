import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphAccordion } from "./CphAccordion";
import { CphDisclosure } from "./CphDisclosure";

describe("CphDisclosure", () => {
  it("uses default empty className", () => {
    const { container } = render(
      <CphDisclosure title="Section">
        <div>content</div>
      </CphDisclosure>,
    );
    expect(container.firstChild).toHaveAttribute("class", "cph-disclosure");
  });

  it("applies className to root element", () => {
    const { container } = render(
      <CphDisclosure title="Section" className="custom-class">
        <div>content</div>
      </CphDisclosure>,
    );
    expect(container.firstChild).toHaveClass("cph-disclosure", "custom-class");
  });

  it("renders collapsed with aria-expanded false", () => {
    render(
      <CphDisclosure title="Section">
        <div>content</div>
      </CphDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Section/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("opens from defaultExpanded", () => {
    render(
      <CphDisclosure title="Section" defaultExpanded>
        <div>content</div>
      </CphDisclosure>,
    );
    expect(screen.getByRole("button", { name: /Section/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("toggles expanded state on trigger click", async () => {
    const user = userEvent.setup();
    render(
      <CphDisclosure title="Section">
        <div>content</div>
      </CphDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Section/ });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("supports controlled isExpanded", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <CphDisclosure title="Section" isExpanded={false} onExpandedChange={onExpandedChange}>
        <div>content</div>
      </CphDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Section/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("supports controlled isExpanded true", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <CphDisclosure title="Section" isExpanded={true} onExpandedChange={onExpandedChange}>
        <div>content</div>
      </CphDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Section/ });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("does not render meta slot when omitted", () => {
    const { container } = render(
      <CphDisclosure title="Section">
        <div>content</div>
      </CphDisclosure>,
    );
    expect(container.querySelector(".cph-disclosure__meta")).toBeNull();
  });

  it("renders meta slot", () => {
    render(
      <CphDisclosure title="Section" meta={<span>3 items</span>}>
        <div>content</div>
      </CphDisclosure>,
    );
    expect(screen.getByText("3 items")).toBeInTheDocument();
  });

  it("wires trigger to panel via aria-controls and aria-labelledby", () => {
    render(
      <CphDisclosure title="Section">
        <div>content</div>
      </CphDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Section/ });
    const panelId = trigger.getAttribute("aria-controls");
    expect(panelId).not.toBeNull();
    const panel = panelId ? document.getElementById(panelId) : null;
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("aria-labelledby", trigger.id!);
  });

  it("toggles on Enter key", async () => {
    const user = userEvent.setup();
    render(
      <CphDisclosure title="Section">
        <div>content</div>
      </CphDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Section/ });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});

describe("CphAccordion", () => {
  it("enforces single expansion with defaultExpandedKeys", async () => {
    const user = userEvent.setup();
    render(
      <CphAccordion defaultExpandedKeys={["a"]}>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const alpha = screen.getByRole("button", { name: /Alpha/ });
    const beta = screen.getByRole("button", { name: /Beta/ });
    expect(alpha).toHaveAttribute("aria-expanded", "true");
    expect(beta).toHaveAttribute("aria-expanded", "false");
    await user.click(beta);
    expect(alpha).toHaveAttribute("aria-expanded", "false");
    expect(beta).toHaveAttribute("aria-expanded", "true");
  });

  it("moves focus between triggers with arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const triggers = screen.getAllByRole("button");
    expect(triggers).toHaveLength(2);
    const [firstTrigger, secondTrigger] = triggers;
    expect(firstTrigger).toBeDefined();
    expect(secondTrigger).toBeDefined();
    await user.click(firstTrigger!);
    fireEvent.keyDown(firstTrigger!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(secondTrigger!);
  });

  it("supports controlled expandedKeys and onExpandedChange", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <CphAccordion expandedKeys={["a"]} onExpandedChange={onExpandedChange}>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const alpha = screen.getByRole("button", { name: /Alpha/ });
    const beta = screen.getByRole("button", { name: /Beta/ });
    expect(alpha).toHaveAttribute("aria-expanded", "true");
    expect(beta).toHaveAttribute("aria-expanded", "false");
    await user.click(beta);
    expect(onExpandedChange).toHaveBeenCalledWith(new Set(["b"]));
  });

  it("moves focus with Home and End from the first trigger", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const [firstTrigger, secondTrigger] = screen.getAllByRole("button");
    expect(firstTrigger).toBeDefined();
    expect(secondTrigger).toBeDefined();
    firstTrigger!.focus();
    fireEvent.keyDown(firstTrigger!, { key: "Home" });
    expect(document.activeElement).toBe(firstTrigger!);
    fireEvent.keyDown(firstTrigger!, { key: "End" });
    expect(document.activeElement).toBe(secondTrigger!);
  });

  it("does not hijack arrow keys when focus is inside panel content", () => {
    render(
      <CphAccordion defaultExpandedKeys={["a"]}>
        <CphDisclosure id="a" title="Alpha">
          <input aria-label="filter" />
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const input = screen.getByLabelText("filter");
    input.focus();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(document.activeElement).toBe(input);
  });

  it("supports allowsMultipleExpanded", async () => {
    const user = userEvent.setup();
    render(
      <CphAccordion allowsMultipleExpanded defaultExpandedKeys={["a", "b"]}>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const alpha = screen.getByRole("button", { name: /Alpha/ });
    const beta = screen.getByRole("button", { name: /Beta/ });
    expect(alpha).toHaveAttribute("aria-expanded", "true");
    expect(beta).toHaveAttribute("aria-expanded", "true");
    await user.click(beta);
    expect(beta).toHaveAttribute("aria-expanded", "false");
    expect(alpha).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps the base class when no className is provided", () => {
    const { container } = render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    expect(container.firstChild).toHaveAttribute("class", "cph-accordion");
  });

  it("merges a custom className with the base class", () => {
    const { container } = render(
      <CphAccordion className="custom">
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    expect(container.firstChild).toHaveAttribute("class", "cph-accordion custom");
  });

  it("defaults to no expanded items", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const [alpha, beta] = screen.getAllByRole("button");
    expect(alpha).toHaveAttribute("aria-expanded", "false");
    expect(beta).toHaveAttribute("aria-expanded", "false");
  });

  it("moves focus to the next trigger on ArrowDown", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
        <CphDisclosure id="c" title="Gamma">
          <div>gamma content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const [first, second] = screen.getAllByRole("button");
    first!.focus();
    fireEvent.keyDown(first!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(second!);
  });

  it("moves focus to the previous trigger on ArrowUp", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
        <CphDisclosure id="c" title="Gamma">
          <div>gamma content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const triggers = screen.getAllByRole("button");
    triggers[1]!.focus();
    fireEvent.keyDown(triggers[1]!, { key: "ArrowUp" });
    expect(document.activeElement).toBe(triggers[0]!);
  });

  it("wraps focus to the last trigger on ArrowUp from the first", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
        <CphDisclosure id="c" title="Gamma">
          <div>gamma content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const triggers = screen.getAllByRole("button");
    triggers[0]!.focus();
    fireEvent.keyDown(triggers[0]!, { key: "ArrowUp" });
    expect(document.activeElement).toBe(triggers[2]!);
  });

  it("moves focus to the first trigger on Home from the last", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
        <CphDisclosure id="c" title="Gamma">
          <div>gamma content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const triggers = screen.getAllByRole("button");
    triggers[2]!.focus();
    fireEvent.keyDown(triggers[2]!, { key: "Home" });
    expect(document.activeElement).toBe(triggers[0]!);
  });

  it("does not move focus on unrelated keys", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
        <CphDisclosure id="c" title="Gamma">
          <div>gamma content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const triggers = screen.getAllByRole("button");
    triggers[0]!.focus();
    fireEvent.keyDown(triggers[0]!, { key: "a" });
    expect(document.activeElement).toBe(triggers[0]!);
  });

  it("prevents default on navigation keys", () => {
    const { container } = render(
      <CphAccordion>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const [first] = screen.getAllByRole("button");
    first!.focus();
    const seen = vi.fn();
    container.firstChild!.addEventListener("keydown", (event) => seen(event.defaultPrevented));
    fireEvent.keyDown(first!, { key: "ArrowDown" });
    expect(seen).toHaveBeenCalledWith(true);
  });

  it("does not expand an item whose id equals the default fallback", () => {
    render(
      <CphAccordion>
        <CphDisclosure id="Stryker was here" title="Stryker">
          <div>stryker content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    expect(screen.getByRole("button", { name: /Stryker/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("disables triggers when isDisabled is set", async () => {
    const user = userEvent.setup();
    render(
      <CphAccordion isDisabled>
        <CphDisclosure id="a" title="Alpha">
          <div>alpha content</div>
        </CphDisclosure>
        <CphDisclosure id="b" title="Beta">
          <div>beta content</div>
        </CphDisclosure>
      </CphAccordion>,
    );
    const triggers = screen.getAllByRole("button");
    triggers.forEach((trigger) => expect(trigger).toBeDisabled());
    await user.click(triggers[1]!);
    expect(triggers[1]).toHaveAttribute("aria-expanded", "false");
  });
});
