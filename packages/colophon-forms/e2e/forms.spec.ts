import { test, expect } from "playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("Colophon Forms E2E", () => {
  test("Field typing + validation error appears and clears", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphfield--validation"));

    const input = page.getByRole("textbox", { name: "Inquiry title" });

    // Type a too-short value and blur → error should appear
    await input.fill("ab");
    await input.evaluate((el) => el.blur());

    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toHaveText(/Too short/);

    // Type enough characters and blur → error should disappear
    await input.fill("abc");
    await input.evaluate((el) => el.blur());

    await expect(page.getByRole("alert")).not.toBeVisible();
  });

  test("Focus ring / focus state", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphfield--with-help"));

    const input = page.getByRole("textbox", { name: "Inquiry title" });
    await input.focus();
    await expect(input).toBeFocused();
  });

  test("Disabled field is not editable", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphfield--disabled"));

    const input = page.getByRole("textbox", { name: "Inquiry title" });
    await expect(input).toBeDisabled();

    // Playwright's fill() blocks on actionability, so assert editability
    // directly rather than trying to type into a field that must refuse input.
    expect(await input.isEditable()).toBe(false);
    await expect(input).toHaveValue("");
  });

  test("Select opens and selection updates the trigger", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphselect--with-help"));

    const trigger = page.getByRole("button", { name: "Inquiry type" });
    await trigger.click();

    const options = page.getByRole("option");
    await expect(options).toHaveCount(3);

    await page.getByRole("option", { name: "Formal research programme" }).click();

    // After selection, the trigger should show the selected option's label
    await expect(trigger).toHaveText("Formal research programme");
  });

  test("Checkbox has valid labels, an accessible description, and toggles from its text", async ({
    page,
  }) => {
    await page.goto(STORY("colophon-forms-cphcheckbox--with-help"));

    const checkbox = page.getByRole("checkbox", {
      name: "Include related correspondence",
    });

    // React Aria renders a native input, so checkedness is the `checked`
    // property rather than an aria-checked attribute.
    await expect(checkbox).not.toBeChecked();
    await expect(checkbox).toHaveAccessibleName("Include related correspondence");
    await expect(checkbox).toHaveAccessibleDescription(
      "Correspondence will be attached to the inquiry record.",
    );
    await expect(page.locator("label")).toHaveCount(1);
    await expect(page.locator("label label")).toHaveCount(0);

    // That input is visually hidden, so it fails Playwright's actionability
    // check. Click the visible text, which activates the wrapping label.
    const label = page.getByText("Include related correspondence", { exact: true });

    await label.click();
    await expect(checkbox).toBeChecked();

    await label.click();
    await expect(checkbox).not.toBeChecked();
  });

  test("Checkbox error implies invalid and remains an accessible description", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphcheckbox--with-error"));

    const checkbox = page.getByRole("checkbox", { name: "Include related correspondence" });
    await expect(checkbox).toHaveAttribute("aria-invalid", "true");
    await expect(checkbox).toHaveAccessibleDescription("You must confirm this to proceed.");
    await expect(page.getByRole("alert")).toHaveText("You must confirm this to proceed.");
    await expect(page.locator("label label")).toHaveCount(0);
  });

  test("Radio options have valid labels and select from their text", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphradio--with-help"));

    const group = page.getByRole("radiogroup", { name: "Visibility" });
    await expect(group).toHaveAccessibleDescription("Choose who can see this inquiry.");
    const team = page.getByRole("radio", {
      name: "Research team Visible to all members of the research team.",
      exact: true,
    });
    const privateDraft = page.getByRole("radio", {
      name: "Private draft Visible only to you until you publish.",
      exact: true,
    });
    await expect(team).not.toBeChecked();
    await expect(privateDraft).not.toBeChecked();
    await expect(page.locator("label label")).toHaveCount(0);

    await page.getByText("Research team", { exact: true }).click();
    await expect(team).toBeChecked();
    await page.getByText("Private draft", { exact: true }).click();
    await expect(privateDraft).toBeChecked();
    await expect(team).not.toBeChecked();
  });

  test("Error summary links focus their fields", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cpherrorsummary--with-errors"));

    /* oxlint-disable eslint/no-await-in-loop -- sequential UI steps: each click changes state the next assertion depends on */
    for (const { message, label, id } of [
      { message: "Title is required.", label: "Title", id: "title" },
      { message: "Enter a valid email address.", label: "Email", id: "email" },
      { message: "Description is too short.", label: "Description", id: "body" },
    ]) {
      const target = page.getByRole("textbox", { name: label, exact: true });
      await expect(target).toHaveAttribute("id", id);
      await expect(target).not.toBeFocused();
      await page.getByRole("link", { name: message }).click();
      await expect(target).toBeFocused();
    }
    /* oxlint-enable eslint/no-await-in-loop */
  });

  test("Error summary maps field names to DOM ids before focusing the field", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cpherrorsummary--with-mapped-field"));
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const target = page.getByRole("textbox", { name: "Title", exact: true });
    const link = page.getByRole("link", { name: "Title is required." });
    await expect(target).toHaveAttribute("id", "title-field");
    await expect(link).toHaveAttribute("href", "#title-field");
    await expect(page.locator('[id="title"]')).toHaveCount(0);
    await expect(target).not.toBeFocused();
    await link.click();
    await expect(target).toBeFocused();
  });

  test("StepIndicator shows step count", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphstepindicator--mid-flow"));

    await expect(page.getByText("Step 2 of 3")).toBeVisible();
  });

  test("Tabs switch panels on selection and navigate with arrow keys", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphtabs--default"));

    const tablist = page.getByRole("tablist", { name: "Import mode" });
    const singlePanel = page.getByText("Upload a single metadata file to begin.");
    const bulkPanel = page.getByText("Drop a directory of files to import in bulk.");

    await expect(tablist).toBeVisible();
    await expect(singlePanel).toBeVisible();
    await expect(bulkPanel).toHaveCount(0);

    // Selecting a tab swaps the mounted panel.
    await page.getByRole("tab", { name: "Bulk directory" }).click();
    await expect(bulkPanel).toBeVisible();
    await expect(singlePanel).toHaveCount(0);

    // Arrow keys move + select within the tablist.
    const singleTab = page.getByRole("tab", { name: "Single file" });
    await singleTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Bulk directory" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(bulkPanel).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await expect(singleTab).toHaveAttribute("aria-selected", "true");
    await expect(singlePanel).toBeVisible();
  });

  test("Keyboard-only operation", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphfield--validation"));

    const input = page.getByRole("textbox", { name: "Inquiry title" });

    // Tab until the field takes focus: inside a Storybook iframe the first Tab
    // can land on the preview wrapper, so a single press is not reliable.
    /* oxlint-disable eslint/no-await-in-loop -- sequential keyboard focus steps depend on previous state */
    for (let attempt = 0; attempt < 5; attempt += 1) {
      if (await input.evaluate((el) => el === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    await expect(input).toBeFocused();

    await input.pressSequentially("ab");

    // Tab away to trigger blur → validation error should appear
    await page.keyboard.press("Tab");
    /* oxlint-enable eslint/no-await-in-loop */

    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toHaveText(/Too short/);
  });
});
