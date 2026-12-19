import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  email,
  minLength,
  required,
  CphField,
  CphForm,
  toValidator,
  type CphFormApi,
  CPH_AUTOSAVE_DEBOUNCE_MS,
  CPH_AUTOSAVE_RECEIPT_MS,
} from "../../index";
import type { CphFormProps } from "./CphForm";
import type { CphFormValidators } from "./useCphForm";

interface Inquiry {
  title: string;
  contact: string;
}

const defaults: Inquiry = { title: "", contact: "" };

function TitleField({ form }: { form: CphFormApi<Inquiry> }): ReactElement {
  return (
    <form.Field
      name="title"
      validators={{
        onBlur: toValidator(required("Give the inquiry a title.")),
      }}
    >
      {(field) => (
        <CphField
          id="title-field"
          label="Inquiry title"
          value={field.state.value}
          onChange={field.handleChange}
          onBlur={field.handleBlur}
        />
      )}
    </form.Field>
  );
}

function Harness(props: {
  onSubmit?: (values: Inquiry) => void | Promise<void>;
  autosave?: { onSave: (values: Inquiry) => void | Promise<void> };
  explicitSave?: boolean;
  hideErrorSummary?: boolean;
  schema?: CphFormProps<Inquiry>["schema"];
  validators?: CphFormValidators<Inquiry>;
  children?: (form: CphFormApi<Inquiry>) => ReactElement;
}): ReactElement {
  const { onSubmit = () => undefined, children } = props;
  return (
    <CphForm<Inquiry>
      defaultValues={defaults}
      onSubmit={onSubmit}
      {...(props.autosave ? { autosave: props.autosave } : {})}
      {...(props.explicitSave !== undefined ? { explicitSave: props.explicitSave } : {})}
      {...(props.hideErrorSummary !== undefined
        ? { hideErrorSummary: props.hideErrorSummary }
        : {})}
      {...(props.schema ? { schema: props.schema } : {})}
      {...(props.validators ? { validators: props.validators } : {})}
    >
      {children ?? ((form) => <TitleField form={form} />)}
    </CphForm>
  );
}

async function submitForm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: /save/i }));
}

describe("CphForm", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it(
    "invokes onSubmit with the entered values when validation passes",
    { timeout: 15_000 },
    async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<Harness onSubmit={onSubmit} />);

      await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Hello");
      await submitForm(user);

      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
      expect(onSubmit).toHaveBeenCalledWith({ title: "Hello", contact: "" });
    },
  );

  it("blocks submit and lists the failing field when a field is invalid", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);

    await user.click(screen.getByRole("textbox", { name: "Inquiry title" }));
    await user.tab();
    await submitForm(user);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Give the inquiry a title."),
    );
    expect(onSubmit).not.toHaveBeenCalled();
    const link = screen.getByRole("link", { name: "Give the inquiry a title." });
    expect(link).toHaveAttribute("href", "#title-field");
    expect(document.getElementById(link.getAttribute("href")!.slice(1))).toBe(
      screen.getByRole("textbox", { name: "Inquiry title" }),
    );
  });

  it("renders the error summary before fields and focuses its heading on failed submit", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await submitForm(user);

    const alert = await screen.findByRole("alert");
    const heading = screen.getByRole("heading", { level: 3, name: "1 field needs attention" });
    const input = screen.getByRole("textbox", { name: "Inquiry title" });
    expect(alert.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await waitFor(() => expect(heading).toHaveFocus());
  });

  it("focuses the summary again after it clears and a later submit fails", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);

    await submitForm(user);
    const heading = await screen.findByRole("heading", {
      level: 3,
      name: "1 field needs attention",
    });
    await waitFor(() => expect(heading).toHaveFocus());

    const input = screen.getByRole("textbox", { name: "Inquiry title" });
    await user.type(input, "Valid inquiry");
    await submitForm(user);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).toBeNull();

    await user.clear(input);
    await submitForm(user);
    const nextHeading = await screen.findByRole("heading", {
      level: 3,
      name: "1 field needs attention",
    });
    await waitFor(() => expect(nextHeading).toHaveFocus());
  });

  it("does not focus the summary for blur-only validation", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const input = screen.getByRole("textbox", { name: "Inquiry title" });
    await user.click(input);
    await user.tab();
    await screen.findByRole("alert");
    const heading = screen.getByRole("heading", { level: 3, name: "1 field needs attention" });
    expect(heading).not.toHaveFocus();
  });

  it("maps summary links with the default <name>-field convention", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);

    await user.click(screen.getByRole("textbox", { name: "Inquiry title" }));
    await user.tab();
    await submitForm(user);

    const link = await screen.findByRole("link", { name: "Give the inquiry a title." });
    expect(link).toHaveAttribute("href", "#title-field");
    expect(document.getElementById("title-field")).toBe(
      screen.getByRole("textbox", { name: "Inquiry title" }),
    );
  });

  it("honors a custom getFieldId mapping over the id convention", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <CphForm<Inquiry>
        defaultValues={defaults}
        onSubmit={onSubmit}
        getFieldId={(name) => `goto-${name}`}
      >
        {(form) => (
          <form.Field
            name="title"
            validators={{ onSubmit: toValidator(required("Give the inquiry a title.")) }}
          >
            {(field) => (
              <CphField
                id="goto-title"
                label="Inquiry title"
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </form.Field>
        )}
      </CphForm>,
    );

    await submitForm(user);

    const link = await screen.findByRole("link", { name: "Give the inquiry a title." });
    expect(link).toHaveAttribute("href", "#goto-title");
    expect(document.getElementById("goto-title")).toBe(
      screen.getByRole("textbox", { name: "Inquiry title" }),
    );
  });

  it("runs onBlur validation only after the field is blurred", async () => {
    const user = userEvent.setup();
    render(
      <CphForm<Inquiry> defaultValues={defaults} onSubmit={() => undefined}>
        {(form) => (
          <form.Field
            name="title"
            validators={{ onBlur: toValidator(minLength(5, "Use at least 5 characters.")) }}
          >
            {(field) => (
              <CphField
                id="title-field"
                label="Inquiry title"
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </form.Field>
        )}
      </CphForm>,
    );
    const input = screen.getByRole("textbox", { name: "Inquiry title" });

    await user.click(input);
    await user.type(input, "ab");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.tab();
    await waitFor(() => expect(screen.getByRole("alert")).toBeVisible());
  });

  it("validates with a Zod schema and reports its message", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const schema = z.object({
      title: z.string().min(3, "Schema needs at least 3 characters."),
      contact: z.string(),
    });
    render(<Harness onSubmit={onSubmit} schema={schema} />);

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "ab");
    await submitForm(user);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Schema needs at least 3 characters."),
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("surfaces a form-level validator message for a field with no rule", async () => {
    const user = userEvent.setup();
    render(
      <CphForm<Inquiry>
        defaultValues={defaults}
        onSubmit={() => undefined}
        validators={{
          onSubmit: ({ value }) => email("Contact needs an email address.")(value.contact),
        }}
      >
        {() => <span>no fields</span>}
      </CphForm>,
    );

    await submitForm(user);
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Contact needs an email address."),
    );
  });

  it("blocks submit when the schema passes but the inline cross-field rule fails", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Harness
        onSubmit={onSubmit}
        schema={z.object({ title: z.string(), contact: z.string() })}
        validators={{
          onSubmit: ({ value }) =>
            value.title !== value.contact ? "Title and contact must match." : undefined,
        }}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Hello");
    await submitForm(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("Title and contact must match.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ["string", "Inline submit failed."],
    ["form error", { form: "Inline submit failed." }],
    ["field error", { fields: { title: "Inline submit failed." } }],
  ])("shows both schema issues and an inline %s", async (_shape, error) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const inline = vi.fn(() => error);
    render(
      <Harness
        onSubmit={onSubmit}
        schema={z.object({
          title: z.string().min(3, "Schema title failed."),
          contact: z.string(),
        })}
        validators={{ onSubmit: inline }}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "ab");
    await submitForm(user);

    const summary = await screen.findByRole("alert");
    expect(summary).toHaveTextContent("Schema title failed.");
    expect(summary).toHaveTextContent("Inline submit failed.");
    expect(summary).not.toHaveTextContent("[object Object]");
    expect(inline).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(within(summary).getByRole("link", { name: /Schema title failed/ })).toHaveAttribute(
      "href",
      "#title-field",
    );
  });

  it("preserves root schema issues alongside an inline error without registered fields", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Harness
        onSubmit={onSubmit}
        schema={z
          .object({ title: z.string(), contact: z.string() })
          .refine(() => false, "Schema cross-field failed.")}
        validators={{ onSubmit: () => "Inline submit failed." }}
      >
        {() => <span>no fields</span>}
      </Harness>,
    );

    await submitForm(user);

    const summary = await screen.findByRole("alert");
    expect(summary).toHaveTextContent("Schema cross-field failed.");
    expect(summary).toHaveTextContent("Inline submit failed.");
    expect(onSubmit).not.toHaveBeenCalled();
    for (const link of within(summary).getAllByRole("link")) {
      expect(document.getElementById(link.getAttribute("href")!.slice(1))).toContainElement(
        summary,
      );
    }
  });

  it("combines two Standard Schemas without losing issues for the same field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Harness
        onSubmit={onSubmit}
        schema={z.object({
          title: z.string().min(3, "Schema title failed."),
          contact: z.string(),
        })}
        validators={{
          onSubmit: z.object({
            title: z.string().min(5, "Inline schema title failed."),
            contact: z.string(),
          }),
        }}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "ab");
    await submitForm(user);

    const summary = await screen.findByRole("alert");
    expect(summary).toHaveTextContent("Schema title failed.");
    expect(summary).toHaveTextContent("Inline schema title failed.");
    expect(within(summary).getAllByRole("link")).toHaveLength(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("treats a callable Standard Schema as a schema, not an inline validator", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const callAsValidator = vi.fn(() => undefined);
    const callableSchema = Object.assign(callAsValidator, {
      "~standard": {
        version: 1 as const,
        vendor: "test",
        validate: (value: unknown) => {
          const { title, contact } = value as Inquiry;
          return title.length < 3
            ? { issues: [{ message: "Callable schema needs 3 characters.", path: ["title"] }] }
            : { value: { title, contact } };
        },
      },
    });
    const inline = vi.fn(() => "Inline submit failed.");
    render(
      <Harness onSubmit={onSubmit} schema={callableSchema} validators={{ onSubmit: inline }} />,
    );

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "ab");
    await submitForm(user);

    const summary = await screen.findByRole("alert");
    expect(summary).toHaveTextContent("Callable schema needs 3 characters.");
    expect(summary).toHaveTextContent("Inline submit failed.");
    expect(callAsValidator).not.toHaveBeenCalled();
    expect(inline).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("allows resubmission after correcting a root schema issue", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Harness
        onSubmit={onSubmit}
        schema={z
          .object({ title: z.string(), contact: z.string() })
          .refine((value) => value.title === "valid", "Schema cross-field failed.")}
        validators={{ onSubmit: () => undefined }}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Inquiry title" });
    await user.type(input, "bad");
    await submitForm(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Schema cross-field failed.");
    expect(onSubmit).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, "valid");
    await submitForm(user);

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ title: "valid", contact: "" }),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    ["root string", { fields: { "": "Root failed." } }],
    ["root strings", { fields: { "": ["Root failed."] } }],
    ["root issues", { fields: { "": [{ message: "Root failed." }] } }],
    ["form strings", { form: ["Root failed."] }],
    ["form issues", { form: [{ message: "Root failed." }] }],
    ["global form strings", { form: ["Root failed."], fields: {} }],
    ["global form issues", { form: [{ message: "Root failed." }], fields: {} }],
  ])("links a custom %s error to the summary", async (_shape, error) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Harness
        onSubmit={onSubmit}
        schema={z.object({ title: z.string(), contact: z.string() })}
        validators={{ onSubmit: () => error }}
      >
        {() => <span>no fields</span>}
      </Harness>,
    );

    await submitForm(user);

    const summary = await screen.findByRole("alert");
    const link = within(summary).getByRole("link", { name: "Root failed." });
    expect(document.getElementById(link.getAttribute("href")!.slice(1))).toContainElement(summary);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([undefined, "Async submit failed."])(
    "preserves async submit validation after both synchronous validators pass (%s)",
    async (asyncError) => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const inline = vi.fn(() => undefined);
      const asyncValidator = vi.fn(async () => asyncError);
      render(
        <Harness
          onSubmit={onSubmit}
          schema={z.object({ title: z.string(), contact: z.string() })}
          validators={{ onSubmit: inline, onSubmitAsync: asyncValidator }}
        />,
      );

      await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Hello");
      await submitForm(user);

      await waitFor(() => expect(Boolean(screen.queryByRole("alert"))).toBe(Boolean(asyncError)));
      expect(screen.queryByRole("alert")?.textContent ?? "").toContain(asyncError ?? "");
      await waitFor(() =>
        expect(onSubmit.mock.calls).toEqual(asyncError ? [] : [[{ title: "Hello", contact: "" }]]),
      );
      expect(inline).toHaveBeenCalled();
      expect(asyncValidator).toHaveBeenCalled();
    },
  );

  it.each([
    ["string", "Form needs attention."],
    ["form object", { form: "Form needs attention." }],
    ["nested form object", { form: { form: "Form needs attention." } }],
  ])("gives each form its own summary anchor for a %s error", async (_shape, error) => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        {[0, 1].map((key) => (
          <CphForm<Inquiry>
            key={key}
            defaultValues={defaults}
            onSubmit={() => undefined}
            validators={{ onSubmit: () => error }}
          >
            {() => <span>no fields</span>}
          </CphForm>
        ))}
      </>,
    );
    const anchors = Array.from(container.querySelectorAll(".cph-form > div[id]"));
    const anchorIds = anchors.map((anchor) => anchor.id);
    expect(anchors).toHaveLength(2);
    expect(new Set(anchorIds).size).toBe(2);

    const buttons = screen.getAllByRole("button", { name: "Save" });
    await user.click(buttons[0]!);
    await user.click(buttons[1]!);
    await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(2));

    for (const [index, summary] of screen.getAllByRole("alert").entries()) {
      const link = within(summary).getByRole("link", { name: "Form needs attention." });
      expect(link).toHaveAttribute("href", `#${anchorIds[index]}`);
      expect(document.getElementById(link.getAttribute("href")!.slice(1))).toBe(anchors[index]);
      expect(anchors[index]).toContainElement(summary);
      expect(anchors[index]).toHaveAttribute("tabindex", "-1");
    }

    const ids = Array.from(document.querySelectorAll("[id]"), (element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps its summary anchor stable when the summary is hidden and shown", () => {
    const { container, rerender } = render(<Harness hideErrorSummary />);
    expect(container.querySelector(".cph-form > div[id]")).toBeNull();

    rerender(<Harness hideErrorSummary={false} />);
    const anchorId = container.querySelector(".cph-form > div[id]")?.id;
    expect(anchorId).toBeTruthy();

    rerender(<Harness hideErrorSummary />);
    expect(container.querySelector(".cph-form > div[id]")).toBeNull();

    rerender(<Harness hideErrorSummary={false} />);
    expect(container.querySelector(".cph-form > div[id]")).toHaveAttribute("id", anchorId);
  });

  it("hides footer actions and save indicator and exposes autosave state to children", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <CphForm<Inquiry>
        defaultValues={defaults}
        onSubmit={() => undefined}
        autosave={{ onSave }}
        hideActions
        hideSaveIndicator
        hideErrorSummary
      >
        {(form, { autosave }) => (
          <>
            <span data-testid="inline-save">{autosave.state}</span>
            <TitleField form={form} />
          </>
        )}
      </CphForm>,
    );

    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    expect(document.querySelector(".cph-form__actions")).toBeNull();
    expect(document.querySelector(".cph-save-indicator")).toBeNull();
    expect(screen.getByTestId("inline-save")).toHaveTextContent("idle");

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");
    await waitFor(() => expect(screen.getByTestId("inline-save")).toHaveTextContent("saved"), {
      timeout: CPH_AUTOSAVE_DEBOUNCE_MS * 6,
    });
    expect(document.querySelector(".cph-save-indicator")).toBeNull();
  });

  it("exposes autosave error state and message to inline indicator children", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValue(new Error("Offline"));
    render(
      <CphForm<Inquiry>
        defaultValues={defaults}
        onSubmit={() => undefined}
        autosave={{ onSave }}
        hideActions
        hideSaveIndicator
        hideErrorSummary
      >
        {(form, { autosave }) => (
          <>
            <span data-testid="inline-save">{autosave.state}</span>
            <span data-testid="inline-error">{autosave.errorMessage ?? ""}</span>
            <TitleField form={form} />
          </>
        )}
      </CphForm>,
    );

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");
    await waitFor(() => expect(screen.getByTestId("inline-save")).toHaveTextContent("error"), {
      timeout: CPH_AUTOSAVE_DEBOUNCE_MS * 6,
    });
    expect(screen.getByTestId("inline-error")).toHaveTextContent("Offline");
  });

  it("autosaves after the debounce and cycles back to idle after the receipt", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<Harness autosave={{ onSave }} />);

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1), {
      timeout: CPH_AUTOSAVE_DEBOUNCE_MS * 6,
    });
    expect(onSave).toHaveBeenCalledWith({ title: "Draft", contact: "" });
    await waitFor(() => expect(screen.getByText("Saved")).toBeVisible());

    await waitFor(() => expect(screen.queryByText("Saved")).not.toBeInTheDocument(), {
      timeout: CPH_AUTOSAVE_RECEIPT_MS * 4,
    });
  });

  it("coalesces rapid typing into a single autosave", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<Harness autosave={{ onSave }} />);

    const input = screen.getByRole("textbox", { name: "Inquiry title" });
    await user.type(input, "a");
    await user.type(input, "b");
    await user.type(input, "c");

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1), {
      timeout: CPH_AUTOSAVE_DEBOUNCE_MS * 6,
    });
    expect(onSave).toHaveBeenCalledWith({ title: "abc", contact: "" });
  });

  it("does not autosave when explicitSave is set", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<Harness autosave={{ onSave }} explicitSave />);

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");

    await new Promise((resolve) => setTimeout(resolve, CPH_AUTOSAVE_DEBOUNCE_MS * 4));
    expect(onSave).not.toHaveBeenCalled();
  });

  it("reports a rejected autosave and surfaces the failure message", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValue(new Error("Network unreachable"));
    render(<Harness autosave={{ onSave }} />);

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");

    await waitFor(() => expect(screen.getByText("Network unreachable")).toBeVisible(), {
      timeout: CPH_AUTOSAVE_DEBOUNCE_MS * 6,
    });
  });

  it("reports a synchronously thrown autosave error instead of staying in saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockImplementation(() => {
      throw new Error("Sync error");
    });
    render(<Harness autosave={{ onSave }} />);

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");

    await waitFor(() => expect(screen.getByText("Sync error")).toBeVisible(), {
      timeout: CPH_AUTOSAVE_DEBOUNCE_MS * 6,
    });
  });

  it("unmounts mid-debounce without warning or a stray save", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const warn = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const { unmount } = render(<Harness autosave={{ onSave }} />);
    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Draft");
    unmount();

    await new Promise((resolve) => setTimeout(resolve, CPH_AUTOSAVE_DEBOUNCE_MS * 4));
    expect(onSave).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("reports dirty state and toggles the submit button while submitting", async () => {
    const user = userEvent.setup();
    let release: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    render(<Harness onSubmit={onSubmit} />);

    expect(screen.getByText("Draft up to date")).toBeVisible();

    await user.type(screen.getByRole("textbox", { name: "Inquiry title" }), "Hello");
    await waitFor(() => expect(screen.getByText("Unsaved changes")).toBeVisible());

    await submitForm(user);
    await waitFor(() => expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled());

    release?.();
    await waitFor(() => expect(screen.getByRole("button", { name: /save/i })).toBeEnabled());
  });

  it("renders the footer Back affordance only when onDiscard is supplied", async () => {
    const onDiscard = vi.fn();
    const { rerender } = render(<Harness />);
    expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();

    rerender(
      <CphForm<Inquiry> defaultValues={defaults} onSubmit={() => undefined} onDiscard={onDiscard}>
        {() => <span>fields</span>}
      </CphForm>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it.each([true, "Leave without saving?"])(
    "forwards confirmDiscard=%s and confirms only after edits",
    async (confirmDiscard) => {
      const user = userEvent.setup();
      const onDiscard = vi.fn();
      const onSubmit = vi.fn();
      const confirm = vi
        .spyOn(window, "confirm")
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(
        <CphForm<Inquiry>
          defaultValues={defaults}
          onSubmit={onSubmit}
          onDiscard={onDiscard}
          confirmDiscard={confirmDiscard}
        >
          {(form) => <TitleField form={form} />}
        </CphForm>,
      );

      await user.click(screen.getByRole("button", { name: "Back" }));
      expect(confirm).not.toHaveBeenCalled();
      expect(onDiscard).toHaveBeenCalledTimes(1);
      onDiscard.mockClear();

      const input = screen.getByRole("textbox", { name: "Inquiry title" });
      await user.type(input, "Unsaved title");
      await user.click(screen.getByRole("button", { name: "Back" }));

      expect(confirm).toHaveBeenCalledExactlyOnceWith(
        confirmDiscard === true ? "Discard unsaved changes?" : confirmDiscard,
      );
      expect(onDiscard).not.toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(input).toHaveValue("Unsaved title");
      expect(screen.getByText("Unsaved changes")).toBeVisible();

      await user.click(screen.getByRole("button", { name: "Back" }));
      expect(confirm).toHaveBeenCalledTimes(2);
      expect(onDiscard).toHaveBeenCalledTimes(1);
      expect(onSubmit).not.toHaveBeenCalled();
    },
  );
});
