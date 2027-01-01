import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphKnowledgeGraph, type CphGraphNode } from "./KnowledgeGraph";
const node: CphGraphNode = {
  id: "n1",
  cx: 100,
  cy: 100,
  r: 7,
  label: "EMPIRICISM",
  lx: 115,
  ly: 100,
  ta: "start",
};
const primary: CphGraphNode = {
  id: "n2",
  cx: 200,
  cy: 120,
  r: 13,
  label: "ENLIGHTENMENT",
  lx: 200,
  ly: 100,
  ta: "middle",
  primary: true,
};
describe("CphKnowledgeGraph", () => {
  it("labels every node and exposes keyboard focus", () => {
    render(
      <CphKnowledgeGraph nodes={[node]} edges={["M100 100 200 200"]} label="Knowledge graph" />,
    );
    expect(screen.getByRole("img", { name: "EMPIRICISM" })).toHaveAttribute("tabindex", "0");
  });
  it("marks highlighted cluster in label", () => {
    render(<CphKnowledgeGraph nodes={[primary]} edges={[]} label="g" />);
    expect(screen.getByRole("img", { name: /highlighted cluster/ })).toBeVisible();
  });

  it("renders an edge path for each edge", () => {
    const { container } = render(
      <CphKnowledgeGraph nodes={[node]} edges={["M100 100 200 200", "M0 0 10 10"]} label="g" />,
    );
    expect(container.querySelectorAll("path")).toHaveLength(2);
  });

  it("applies base and highlighted classes to dots and labels", () => {
    const { container } = render(
      <CphKnowledgeGraph nodes={[node, primary]} edges={[]} label="g" />,
    );
    const dots = Array.from(container.querySelectorAll("circle.cph-graph__dot, circle"));
    const nonPrimaryDot = container.querySelector("circle:nth-of-type(2)") ?? null;
    const dotClasses = Array.from(container.querySelectorAll("circle")).map((c) =>
      c.getAttribute("class"),
    );
    expect(dotClasses).toContain("cph-graph__dot");
    expect(dotClasses).toContain("cph-graph__dot cph-graph__dot--primary");
    const primaryDot = Array.from(container.querySelectorAll("circle")).find((c) =>
      c.getAttribute("class")?.includes("cph-graph__dot--primary"),
    );
    expect(primaryDot).not.toBeUndefined();
    const nonPrimaryDotClass = Array.from(container.querySelectorAll("circle"))
      .map((c) => c.getAttribute("class"))
      .find((c) => c === "cph-graph__dot");
    expect(nonPrimaryDotClass).toBe("cph-graph__dot");
    const labelClasses = Array.from(container.querySelectorAll("text")).map((t) =>
      t.getAttribute("class"),
    );
    expect(labelClasses).toContain("cph-graph__label");
    expect(labelClasses).toContain("cph-graph__label cph-graph__label--primary");
    const nonPrimaryLabelClass = labelClasses.find((c) => c === "cph-graph__label");
    expect(nonPrimaryLabelClass).toBe("cph-graph__label");
  });
});
