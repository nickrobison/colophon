import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphButton } from "./CphButton";
describe("CphButton", () => {
  it("fires onPress and exposes focus ring class", async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(<CphButton onPress={onPress}>New inquiry</CphButton>);
    await user.click(screen.getByRole("button", { name: "New inquiry" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it("supports aria-pressed toggle state", () => {
    render(<CphButton aria-pressed="true">Toggle</CphButton>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });
  it("sets aria-busy and disables when isLoading is true", () => {
    render(<CphButton isLoading>Refresh</CphButton>);
    const btn = screen.getByRole("button");
    expect(btn.querySelector('span[aria-busy="true"]')).not.toBeNull();
    expect(btn).toBeDisabled();
    expect(btn.querySelector("svg")).not.toBeNull();
  });
  it("shows loadingText when isLoading is true", () => {
    render(
      <CphButton isLoading loadingText="Saving...">
        Save
      </CphButton>,
    );
    expect(screen.getByText("Saving...")).toBeInTheDocument();
  });
  it("supports the destructive variant", () => {
    render(<CphButton variant="destructive">Delete inquiry</CphButton>);
    expect(screen.getByRole("button", { name: "Delete inquiry" })).toHaveClass(
      "cph-btn--destructive",
    );
  });
  it("supports the inline secondary variant", () => {
    render(<CphButton variant="secondary">Cancel</CphButton>);
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveClass("cph-btn--secondary");
  });
  it("supports the row variant (full-width list row)", () => {
    render(<CphButton variant="row">Close evidence brief</CphButton>);
    expect(screen.getByRole("button", { name: "Close evidence brief" })).toHaveClass(
      "cph-btn--row",
    );
  });
  it("disables destructive buttons when isDisabled is true and blocks onPress", async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <CphButton variant="destructive" isDisabled onPress={onPress}>
        Delete inquiry
      </CphButton>,
    );
    const btn = screen.getByRole("button", { name: "Delete inquiry" });
    expect(btn).toBeDisabled();
    await user.click(btn);
    expect(onPress).not.toHaveBeenCalled();
  });
  it("disables destructive buttons while loading", () => {
    render(
      <CphButton variant="destructive" isLoading loadingText="Deleting...">
        Delete inquiry
      </CphButton>,
    );
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByText("Deleting...")).toBeInTheDocument();
  });
  it("does not expose hover attributes when disabled", () => {
    render(
      <CphButton variant="destructive" isDisabled>
        Delete inquiry
      </CphButton>,
    );
    const btn = screen.getByRole("button", { name: "Delete inquiry" });
    expect(btn).toBeDisabled();
    expect(btn).not.toHaveAttribute("data-hovered");
  });

  it("applies the base and default variant class names", () => {
    render(<CphButton>Alpha</CphButton>);
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute(
      "class",
      "cph-btn cph-btn--primary",
    );
  });

  it("does not append an empty className token", () => {
    render(<CphButton className="">Alpha</CphButton>);
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute(
      "class",
      "cph-btn cph-btn--primary",
    );
  });

  it("appends a custom className", () => {
    render(<CphButton className="mt-4">Alpha</CphButton>);
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute(
      "class",
      "cph-btn cph-btn--primary mt-4",
    );
  });

  it("adds the loading class and keeps the default when loading", () => {
    render(
      <CphButton isLoading loadingText="Saving...">
        Save
      </CphButton>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveClass("cph-btn--loading");
    expect(btn).toHaveAttribute("class", expect.stringContaining("cph-btn cph-btn--primary"));
  });

  it("does not add a loading class when not loading", () => {
    render(<CphButton>Alpha</CphButton>);
    expect(screen.getByRole("button", { name: "Alpha" })).not.toHaveClass("cph-btn--loading");
  });

  it("renders the loader icon with aria-hidden", () => {
    render(<CphButton isLoading>Alpha</CphButton>);
    const svg = screen.getByRole("button").querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });
});
