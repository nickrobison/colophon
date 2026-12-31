import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ConfigTestProviders } from "../testProviders";
import { FormsPage } from "./FormsPage";

function renderFormsPage() {
  return render(
    <ConfigTestProviders>
      <FormsPage />
    </ConfigTestProviders>,
  );
}

describe("FormsPage", () => {
  it("autosaves keyword edits with a Saving… then Saved receipt", async () => {
    const user = userEvent.setup();
    renderFormsPage();

    const keyword = screen.getByRole("textbox", { name: "Default keyword" });
    await user.type(keyword, " guide");
    expect(keyword).toHaveValue("Knowledge transfer guide");
    await waitFor(() => expect(screen.getByText("Saving…")).toBeVisible(), { timeout: 5000 });
    await waitFor(() => expect(screen.getByText("Saved")).toBeVisible(), { timeout: 5000 });
  }, 15000);

  it("shows the field attention summary when Save & continue is clicked while the form is invalid", async () => {
    const user = userEvent.setup();
    renderFormsPage();

    expect(
      screen.queryByRole("heading", { name: "2 fields need attention" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save & continue" }));
    await waitFor(
      () => expect(screen.getByRole("heading", { name: "2 fields need attention" })).toBeVisible(),
      { timeout: 3000 },
    );

    const titleLink = screen.getByRole("link", {
      name: "Add a working title before saving the inquiry.",
    });
    expect(titleLink).toHaveAttribute("href", "#title-field");
    const abstractLink = screen.getByRole("link", {
      name: "Add a short abstract describing the question you will investigate.",
    });
    expect(abstractLink).toHaveAttribute("href", "#abstract-field");
  });

  it("saves the inquiry once the required fields are filled", async () => {
    const user = userEvent.setup();
    renderFormsPage();

    const title = screen.getByRole("textbox", { name: "Working title" });
    const abstract = screen.getByRole("textbox", { name: "Abstract" });
    fireEvent.change(title, { target: { value: "The observable roots of civic order" } });
    fireEvent.change(abstract, {
      target: { value: "This inquiry traces how observational methods shaped civic reasoning." },
    });
    expect(title).toHaveValue("The observable roots of civic order");
    expect(abstract).toHaveValue(
      "This inquiry traces how observational methods shaped civic reasoning.",
    );
    await user.click(screen.getByRole("button", { name: "Save & continue" }));
    await waitFor(() => expect(screen.getByText("Inquiry saved.")).toBeVisible(), {
      timeout: 3000,
    });
  });
});
