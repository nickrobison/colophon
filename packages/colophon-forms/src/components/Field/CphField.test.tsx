import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphField } from "./CphField";

describe("CphField", () => {
  it("renders label and accessible textbox (happy path)", () => {
    render(<CphField label="Inquiry title" />);
    expect(screen.getByLabelText("Inquiry title")).toBeVisible();
    expect(screen.getByRole("textbox")).toBeVisible();
  });

  it("forwards placeholder to the input", () => {
    const { rerender } = render(
      <CphField label="Source title" placeholder="e.g. The Structure of Scientific Revolutions" />,
    );
    expect(screen.getByLabelText("Source title")).toHaveAttribute(
      "placeholder",
      "e.g. The Structure of Scientific Revolutions",
    );

    rerender(<CphField label="Source title" />);
    expect(screen.getByLabelText("Source title")).not.toHaveAttribute("placeholder");
  });

  it("renders help text when provided; omits when not", () => {
    const { rerender } = render(<CphField label="Email" help="We'll never share this." />);
    expect(screen.getByText("We'll never share this.")).toBeVisible();

    rerender(<CphField label="Email" />);
    expect(screen.queryByText("We'll never share this.")).not.toBeInTheDocument();
  });

  it("exposes help as the input's accessible description", () => {
    render(<CphField label="Email" help="We'll never share this." />);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription(
      "We'll never share this.",
    );
  });

  it("renders Required marker when marker='required'", () => {
    render(<CphField label="Name" marker="required" />);
    expect(screen.getByText("Required")).toBeVisible();
  });

  it("renders Optional marker when marker='optional'", () => {
    render(<CphField label="Nickname" marker="optional" />);
    expect(screen.getByText("Optional")).toBeVisible();
  });

  it("shows the validate message with icon and aria-invalid on an invalid value", async () => {
    const user = userEvent.setup();
    render(
      <CphField
        label="Email"
        type="email"
        validate={(value: string) =>
          value.includes("@")
            ? value.length < 3
              ? "Too short."
              : true
            : "Enter a valid email address."
        }
      />,
    );

    const input = screen.getByLabelText("Email");
    await user.type(input, "not-an-email");
    await user.tab();

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Enter a valid email address.");
    expect(alert).toContainHTML("svg");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a valid email address.");
  });

  it("clears the error once the value becomes valid", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CphField
        label="Name"
        validate={(value: string) => (value.length < 3 ? "Too short." : true)}
      />,
    );

    const input = screen.getByLabelText("Name");
    await user.type(input, "ab");
    await user.tab();

    expect(screen.getByRole("alert")).toHaveTextContent("Too short.");
    expect(container.querySelector(".cph-field")).toHaveAttribute("data-invalid", "true");

    await user.type(input, "cde");
    await user.tab();

    expect(screen.queryByRole("alert")).toBeNull();
    expect(container.querySelector(".cph-field")).not.toHaveAttribute("data-invalid");
  });

  it("disabled field is not editable", () => {
    render(<CphField label="Locked" isDisabled />);
    const input = screen.getByLabelText("Locked");
    expect(input).toBeDisabled();
    expect(input).not.toBeEnabled();
  });

  it("shows error role and TriangleAlert icon when invalid without validate (uses fallback)", () => {
    render(<CphField label="Required field" isRequired isInvalid />);

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toContainHTML("svg");
    expect(alert).toHaveTextContent("Enter a valid value.");
    expect(screen.getByRole("textbox", { name: "Required field" })).toHaveAccessibleDescription(
      "Enter a valid value.",
    );
  });

  it("invokes className callback with render props and applies the result", () => {
    const callback = vi.fn(({ isInvalid }) => (isInvalid ? "is-bad" : "is-good"));
    const { container } = render(<CphField label="Test" className={callback} />);

    expect(callback).toHaveBeenCalled();
    expect(container.querySelector(".cph-field")).toHaveClass("is-good");
  });

  it("merges inputClassName onto the input control", () => {
    render(<CphField label="Test" inputClassName="custom-control" />);

    expect(screen.getByRole("textbox", { name: "Test" })).toHaveClass(
      "cph-field__control",
      "custom-control",
    );
  });
});
