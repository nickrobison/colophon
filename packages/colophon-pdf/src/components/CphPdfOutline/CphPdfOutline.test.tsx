import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfOutline } from "./CphPdfOutline";

const mocks = vi.hoisted(() => {
  const capability = {
    ensureLoaded: vi.fn(),
    toggle: vi.fn(),
    activate: vi.fn(),
  };
  const state = {
    items: [] as Array<Record<string, unknown>>,
    rows: [] as Array<Record<string, unknown>>,
    current: null as Record<string, unknown> | null,
    selected: [] as Array<Record<string, unknown>>,
    status: "idle" as string,
    incomplete: false,
    canEdit: true,
  };
  return { capability, state };
});

vi.mock("@embedpdf/react", () => ({
  useOutline: () => mocks.capability,
  useOutlineState: () => mocks.state,
}));

function outlineRow(overrides: Record<string, unknown> = {}) {
  return {
    item: {
      ref: { kind: "objectNumber", objectNumber: 1 },
      parent: null,
      title: "Knowledge does not arrive alone.",
      target: null,
      action: null,
      open: true,
      color: null,
      bold: false,
      italic: false,
    },
    depth: 0,
    hasChildren: false,
    expanded: false,
    ...overrides,
  };
}

describe("CphPdfOutline", () => {
  beforeEach(() => {
    mocks.capability.ensureLoaded.mockClear();
    mocks.capability.toggle.mockClear();
    mocks.capability.activate.mockClear();
    mocks.state.status = "idle";
    mocks.state.rows = [];
    mocks.state.current = null;
  });

  it("renders the empty state for a document without an outline", () => {
    mocks.state.status = "ready";
    render(<CphPdfOutline />);
    expect(screen.getByText("This document has no outline")).toBeInTheDocument();
  });

  it("renders outline entries from the loaded rows", () => {
    mocks.state.status = "ready";
    mocks.state.rows = [outlineRow()];
    render(<CphPdfOutline />);
    expect(screen.getByText("Knowledge does not arrive alone.")).toBeInTheDocument();
    expect(screen.getByRole("treegrid", { name: "Table of contents" })).toBeInTheDocument();
  });

  it("marks the current item with aria-current", () => {
    mocks.state.status = "ready";
    mocks.state.rows = [outlineRow()];
    mocks.state.current = { kind: "objectNumber", objectNumber: 1 };
    render(<CphPdfOutline />);
    expect(
      screen.getByRole("button", { name: "Knowledge does not arrive alone." }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("toggles a collapsible section", async () => {
    const user = userEvent.setup();
    mocks.state.status = "ready";
    mocks.state.rows = [
      outlineRow({
        item: { ...outlineRow().item, title: "I · On the architecture of inquiry" },
        hasChildren: true,
        expanded: true,
      }),
      outlineRow({
        item: {
          ...outlineRow().item,
          ref: { kind: "objectNumber", objectNumber: 2 },
          title: "Evidence and interpretation",
        },
        depth: 1,
        hasChildren: false,
        expanded: false,
      }),
    ];
    render(<CphPdfOutline />);
    await user.click(
      screen.getByRole("button", {
        name: /(Expand|Collapse) I · On the architecture of inquiry/,
      }),
    );
    expect(mocks.capability.toggle).toHaveBeenCalled();
  });

  it("activates an outline entry to jump to its page", async () => {
    const user = userEvent.setup();
    mocks.state.status = "ready";
    mocks.state.rows = [outlineRow()];
    render(<CphPdfOutline />);
    await user.click(screen.getByText("Knowledge does not arrive alone."));
    expect(mocks.capability.activate).toHaveBeenCalledWith({
      kind: "objectNumber",
      objectNumber: 1,
    });
  });

  it("collapses and expands the panel via the toggle", async () => {
    const user = userEvent.setup();
    mocks.state.status = "ready";
    mocks.state.rows = [outlineRow()];
    render(<CphPdfOutline />);
    expect(screen.getByText("Knowledge does not arrive alone.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hide outline" }));
    expect(screen.queryByText("Knowledge does not arrive alone.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show outline" }));
    expect(screen.getByText("Knowledge does not arrive alone.")).toBeInTheDocument();
  });
});
