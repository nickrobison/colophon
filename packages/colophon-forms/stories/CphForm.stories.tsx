import type { Meta, StoryObj } from "@storybook/react";
import { useSelector } from "@tanstack/react-form";
import { useState, type ReactElement } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import {
  CphField,
  CphFieldRow,
  CphForm,
  CphFormSection,
  CphSaveIndicator,
  CphSelect,
  CphStepIndicator,
  email,
  required,
  useCphField,
  useCphForm,
  type CphFormApi,
} from "../src";

interface Inquiry {
  title: string;
  contact: string;
}

const inquiry: Inquiry = { title: "", contact: "" };

const wizardSteps = [{ label: "Origin" }, { label: "Details" }, { label: "Review" }];

// Delayed so the "Saving…" window is observable instead of flashing past.
const autosave = {
  onSave: () =>
    new Promise<void>((resolve) => {
      setTimeout(resolve, 800);
    }),
};

interface Preferences {
  keyword: string;
  owner: string;
}

const preferences: Preferences = { keyword: "Knowledge transfer", owner: "ada" };

const ownerOptions = [
  { value: "ada", label: "Ada Mercer" },
  { value: "jon", label: "Jon Bell" },
  { value: "mira", label: "Mira Chen" },
];

function InlineAutosaveFields({ form }: Readonly<{ form: CphFormApi<Preferences> }>): ReactElement {
  const keyword = useCphField(form, "keyword");
  return (
    <CphFieldRow>
      <CphField {...keyword.props} label="Default keyword" />
      <form.Field name="owner">
        {(field) => (
          <CphSelect
            label="Default owner"
            options={ownerOptions}
            selectedKey={field.state.value}
            onSelectionChange={(key) => {
              if (typeof key === "string") field.handleChange(key);
            }}
            onBlur={() => field.handleBlur()}
          />
        )}
      </form.Field>
    </CphFieldRow>
  );
}

function InlineAutosaveCardForm(): ReactElement {
  return (
    <CphForm<Preferences>
      defaultValues={preferences}
      onSubmit={() => undefined}
      autosave={autosave}
      hideErrorSummary
      hideActions
      hideSaveIndicator
    >
      {(form, { autosave: saveState }) => (
        <div
          style={{
            display: "grid",
            gap: "var(--cph-space-4)",
            padding: "var(--cph-space-6)",
            border: "1px solid var(--cph-line)",
            background: "var(--cph-paper-raised)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "var(--cph-space-4)",
            }}
          >
            <div>
              <span className="cph-eyebrow">Quick edit</span>
              <h3 style={{ margin: "var(--cph-space-1) 0 0", fontWeight: 500 }}>
                Index preferences
              </h3>
            </div>
            <CphSaveIndicator
              state={saveState.state}
              {...(saveState.errorMessage === undefined
                ? {}
                : { errorMessage: saveState.errorMessage })}
            />
          </div>
          <InlineAutosaveFields form={form} />
        </div>
      )}
    </CphForm>
  );
}

const CphFormInquiry = CphForm<Inquiry>;

function TitleField({ form }: Readonly<{ form: CphFormApi<Inquiry> }>): ReactElement {
  const title = useCphField(form, "title", {
    validators: [required("Give the inquiry a title.")],
  });
  return <CphField {...title.props} label="Inquiry title" />;
}

function ContactField({ form }: Readonly<{ form: CphFormApi<Inquiry> }>): ReactElement {
  const contact = useCphField(form, "contact", {
    validators: [email("Contact needs an email address.")],
  });
  return <CphField {...contact.props} label="Contact email" />;
}

function AutosaveForm(): ReactElement {
  return (
    <CphForm<Inquiry> defaultValues={inquiry} onSubmit={() => undefined} autosave={autosave}>
      {(form) => <TitleField form={form} />}
    </CphForm>
  );
}

function ExplicitSaveForm(): ReactElement {
  return (
    <CphForm<Inquiry>
      defaultValues={inquiry}
      onSubmit={() => undefined}
      autosave={autosave}
      explicitSave
    >
      {(form) => (
        <>
          <TitleField form={form} />
          <ContactField form={form} />
        </>
      )}
    </CphForm>
  );
}

function WizardForm(): ReactElement {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const isLast = step === wizardSteps.length - 1;

  return (
    <CphForm<Inquiry>
      defaultValues={inquiry}
      onSubmit={() => {
        if (isLast) setSubmitted(true);
        else setStep((current) => current + 1);
      }}
      submitLabel={isLast ? "Submit form" : "Next"}
    >
      {(form) => (
        <>
          <CphStepIndicator steps={wizardSteps} current={step} />
          {step === 0 && (
            <CphFormSection eyebrow="Step one" title="Origin">
              <TitleField form={form} />
            </CphFormSection>
          )}
          {step === 1 && (
            <CphFormSection eyebrow="Step two" title="Details">
              <ContactField form={form} />
            </CphFormSection>
          )}
          {step === 2 && (
            <CphFormSection eyebrow="Step three" title="Review">
              <p>Origin and details are captured. Submit to send the inquiry.</p>
            </CphFormSection>
          )}
          {submitted && <p>Inquiry submitted.</p>}
        </>
      )}
    </CphForm>
  );
}

function InvalidSubmitForm(): ReactElement {
  return (
    <CphForm<Inquiry> defaultValues={inquiry} onSubmit={() => undefined}>
      {(form) => <TitleField form={form} />}
    </CphForm>
  );
}

const meta: Meta<typeof CphFormInquiry> = {
  title: "Colophon/Forms/CphForm",
  component: CphFormInquiry,
};
export default meta;
type S = StoryObj<typeof CphFormInquiry>;

export const WithAutosave: S = {
  render: () => <AutosaveForm />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Draft up to date")).toBeVisible();

    await userEvent.type(c.getByRole("textbox", { name: "Inquiry title" }), "Draft");
    await waitFor(() => expect(c.getByText("Saving…")).toBeVisible(), { timeout: 5000 });
    await waitFor(() => expect(c.getByText("Saved")).toBeVisible(), { timeout: 5000 });
  },
};

// Play-free twin of WithAutosave for the E2E suite: Storybook 8.6 always runs
// `play` in the iframe, so E2E cannot target a story that mutates itself.
export const WithAutosaveE2E: S = { render: () => <AutosaveForm /> };

export const ExplicitSaveWithError: S = {
  render: () => <ExplicitSaveForm />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Inquiry title" }), "Road salt in winter");
    await expect(c.getByText("Unsaved changes")).toBeVisible();

    await userEvent.click(c.getByRole("textbox", { name: "Contact email" }));
    await userEvent.click(c.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(c.getByRole("alert")).toBeInTheDocument(), { timeout: 3000 });
    await expect(c.getByRole("alert")).toHaveTextContent("Contact needs an email address.");
    await expect(c.getByRole("link", { name: "Contact needs an email address." })).toHaveAttribute(
      "href",
      "#contact-field",
    );
    await expect(c.getByRole("heading", { name: "1 field needs attention" })).toHaveFocus();
    // explicitSave suppresses autosave even though it is configured.
    await expect(c.queryByText("Saving…")).not.toBeInTheDocument();
  },
};

export const ExplicitSaveWithErrorE2E: S = { render: () => <ExplicitSaveForm /> };

export const InlineAutosaveCard: StoryObj<typeof InlineAutosaveCardForm> = {
  render: () => <InlineAutosaveCardForm />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Default keyword" }), " guide");
    await waitFor(() => expect(c.getByText("Saving…")).toBeVisible(), { timeout: 5000 });
    await waitFor(() => expect(c.getByText("Saved")).toBeVisible(), { timeout: 5000 });
    await expect(c.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    await expect(c.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const MultiStepWizard: S = {
  render: () => <WizardForm />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Step 1 of 3")).toBeVisible();

    await userEvent.click(c.getByRole("button", { name: "Next" }));
    await waitFor(
      () => expect(c.getByRole("alert")).toHaveTextContent("Give the inquiry a title."),
      { timeout: 3000 },
    );
    await expect(c.getByText("Step 1 of 3")).toBeVisible();

    await userEvent.type(c.getByRole("textbox", { name: "Inquiry title" }), "Ada");
    await userEvent.click(c.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(c.getByText("Step 2 of 3")).toBeVisible(), { timeout: 3000 });
    await expect(c.getByRole("heading", { name: "Details" })).toBeVisible();

    await userEvent.type(c.getByRole("textbox", { name: "Contact email" }), "ada@example.com");
    await userEvent.click(c.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(c.getByText("Step 3 of 3")).toBeVisible(), { timeout: 3000 });
    await expect(c.getByRole("heading", { name: "Review" })).toBeVisible();

    await userEvent.click(c.getByRole("button", { name: "Submit form" }));
    await waitFor(() => expect(c.getByText("Inquiry submitted.")).toBeVisible(), { timeout: 3000 });
  },
};

export const MultiStepWizardE2E: S = { render: () => <WizardForm /> };

export const InvalidAfterFailedSubmit: S = {
  render: () => <InvalidSubmitForm />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("alert")).not.toBeInTheDocument();

    await userEvent.click(c.getByRole("button", { name: "Save" }));
    await waitFor(
      () => expect(c.getByRole("alert")).toHaveTextContent("Give the inquiry a title."),
      { timeout: 3000 },
    );
    await expect(c.getByRole("link", { name: "Give the inquiry a title." })).toHaveAttribute(
      "href",
      "#title-field",
    );
  },
};

export const InvalidAfterFailedSubmitE2E: S = { render: () => <InvalidSubmitForm /> };

/**
 * The headless path: `useCphForm` owns the TanStack wiring outside `CphForm`'s
 * render prop, `useCphField` binds inputs without `form.Field` boilerplate.
 * Errors render from the field store; `CphForm` is the polished summary route.
 */
function HeadlessHooksForm(): ReactElement {
  const { form } = useCphForm<Inquiry>({
    defaultValues: inquiry,
    onSubmit: () => undefined,
  });
  const title = useCphField(form, "title", {
    validators: [required("Give the inquiry a title.")],
  });
  const errors = useSelector(title.field.store, (state) => state.meta.errors);

  return (
    <form
      className="cph-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <CphField {...title.props} label="Inquiry title" />
      {errors.length > 0 && (
        <p role="alert">
          {errors.map((error) => (typeof error === "string" ? error : "")).join(" ")}
        </p>
      )}
      <button type="submit">Save</button>
    </form>
  );
}

export const HeadlessHooks: S = {
  render: () => <HeadlessHooksForm />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("alert")).not.toBeInTheDocument();

    await userEvent.click(c.getByRole("button", { name: "Save" }));
    await waitFor(
      () => expect(c.getByRole("alert")).toHaveTextContent("Give the inquiry a title."),
      { timeout: 3000 },
    );
  },
};
