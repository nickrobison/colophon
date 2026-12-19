import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphTable } from "./CphTable";
const rows = [
  {
    id: "KPL-041",
    inquiry: "Civic order",
    owner: "Ada Mercer",
    sources: 128,
    stageLabel: "Synthesis",
    updated: "12 min ago",
    note: "Comparison ready.",
    concepts: [],
  },
];
const multipleRows = [
  ...rows,
  {
    id: "KPL-038",
    inquiry: "Natural citizen",
    owner: "Jon Bell",
    sources: 84,
    stageLabel: "Analysis",
    updated: "Yesterday",
    note: "Annotations contested.",
    concepts: [],
  },
];
describe("CphTable", () => {
  it("expands detail row on toggle", async () => {
    const user = userEvent.setup();
    render(<CphTable rows={rows} />);
    expect(screen.queryByText("Comparison ready.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(screen.getByText("Comparison ready.")).toBeVisible();
  });
  it("keeps expansion attached to the right row without missing-key warnings", async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<CphTable rows={multipleRows} />);
    await user.click(screen.getByRole("button", { name: "Expand Natural citizen" }));
    expect(screen.getByText("Annotations contested.")).toBeVisible();
    expect(screen.queryByText("Comparison ready.")).toBeNull();
    expect(
      consoleError.mock.calls.some((call) =>
        call.some((part) => String(part).includes('unique "key" prop')),
      ),
    ).toBe(false);
    consoleError.mockRestore();
  });
});
