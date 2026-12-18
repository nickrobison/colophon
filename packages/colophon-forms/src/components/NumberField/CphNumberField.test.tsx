import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CphNumberField } from "./CphNumberField";

describe("CphNumberField", () => {
  it("renders label and a number input", () => {
    const { container } = render(<CphNumberField label="Quantity" />);
    expect(screen.getByText("Quantity")).toBeVisible();
    const input = screen.getByRole("spinbutton", { name: "Quantity" });
    expect(input).toHaveAttribute("type", "number");
    expect(container.querySelector(".cph-number-field")).not.toBeNull();
  });

  it("renders help text when provided; omits when not", () => {
    const { rerender } = render(<CphNumberField label="Quantity" help="Enter a whole number." />);
    expect(screen.getByText("Enter a whole number.")).toBeVisible();

    rerender(<CphNumberField label="Quantity" />);
    expect(screen.queryByText("Enter a whole number.")).not.toBeInTheDocument();
  });

  it("applies defaultValue to the input", () => {
    render(<CphNumberField label="Quantity" defaultValue={3} />);
    expect(screen.getByRole("spinbutton")).toHaveValue(3);
  });

  it("forwards id to the input", () => {
    render(<CphNumberField label="Quantity" id="quantity" />);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("id", "quantity");
  });

  it("does not render steppers by default; renders them when steppers is true", () => {
    const { container, rerender } = render(<CphNumberField label="Quantity" />);
    expect(container.querySelector('[slot="increment"]')).toBeNull();
    expect(container.querySelector('[slot="decrement"]')).toBeNull();

    rerender(<CphNumberField label="Quantity" steppers />);
    expect(container.querySelector('[slot="increment"]')).not.toBeNull();
    expect(container.querySelector('[slot="decrement"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Increase" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Decrease" })).toBeVisible();
  });

  it("step buttons move the value by step", async () => {
    const user = userEvent.setup();
    render(<CphNumberField label="Quantity" step={2} steppers defaultValue={0} />);
    const input = screen.getByRole("spinbutton");
    await user.click(screen.getByRole("button", { name: "Increase" }));
    expect(input).toHaveValue(2);
    await user.click(screen.getByRole("button", { name: "Decrease" }));
    expect(input).toHaveValue(0);
  });

  it("passes min, max, and step to the NumberField", async () => {
    const user = userEvent.setup();
    render(<CphNumberField label="Quantity" min={1} max={9} step={2} steppers defaultValue={1} />);
    const input = screen.getByRole("spinbutton");
    await user.click(screen.getByRole("button", { name: "Decrease" }));
    expect(input).toHaveValue(1);
    await user.click(screen.getByRole("button", { name: "Increase" }));
    expect(input).toHaveValue(3);
  });

  it("is disabled when isDisabled is true", () => {
    render(<CphNumberField label="Quantity" isDisabled />);
    expect(screen.getByRole("spinbutton")).toBeDisabled();
  });

  it("disables the step buttons when isDisabled is true and steppers is set", () => {
    render(<CphNumberField label="Quantity" isDisabled steppers />);
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
  });

  it("is read-only when isReadOnly is true", () => {
    render(<CphNumberField label="Quantity" isReadOnly />);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("readonly");
  });

  it("shows the fallback error message when invalid", () => {
    const { container } = render(<CphNumberField label="Quantity" isInvalid />);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid number.");
    expect(container.querySelector(".cph-number-field")).toHaveAttribute("data-invalid", "true");
  });

  it("uses errorMessage as the invalid message", () => {
    render(<CphNumberField label="Quantity" isInvalid errorMessage="Enter a whole number." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a whole number.");
  });
});
