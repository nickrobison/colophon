/** @packageDocumentation Demo forms page matching the Figma forms specimen. */

import {
  CphDensityToggle,
  CphMasthead,
  CphPageHeading,
  CphProvider,
  CphSectionHeading,
  CphTableOfContents,
  CphThemeToggle,
} from "@nickrobison/colophon";
import {
  CphCheckbox,
  CphCheckboxGroup,
  CphDateField,
  CphField,
  CphFieldRow,
  CphForm,
  CphFormSection,
  CphRadio,
  CphSaveIndicator,
  CphSelect,
  CphStepIndicator,
  CphTextarea,
  email,
  required,
  useCphField,
  type CphFormApi,
} from "@nickrobison/colophon-forms";
import { Check } from "lucide-react";
import { useState, type ReactElement } from "react";

import { readAppearance } from "../appearance";
import {
  inquiryDefaults,
  inquirySteps,
  isEndBeforeStart,
  ownerOptions,
  preferences,
  scopeOptions,
  visibilityOptions,
  type InquiryValues,
  type Preferences,
} from "../formFixtures";

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "forms", label: "Forms" },
  { id: "tables", label: "Tables" },
  { id: "document", label: "Document studio" },
];

const tocItems = [
  { id: "field-anatomy", label: "01 · Field anatomy" },
  { id: "field-states", label: "02 · States" },
  { id: "autosave", label: "03 · Autosave" },
  { id: "explicit-save", label: "04 · Explicit save" },
];

function SourceTitleSpecimen() {
  return (
    <div className="demo-forms-surface">
      <CphField
        label="Source title"
        help="Use the title as it appears in the source catalogue."
        marker="optional"
        placeholder="e.g. The Structure of Scientific Revolutions"
      />
      <p className="demo-forms-anatomy-note">
        <span>01</span> Label &amp; marker <i />
        <span>02</span> Help text <i />
        <span>03</span> L0 control
      </p>
    </div>
  );
}

function FieldStatesSpecimens() {
  return (
    <div className="demo-forms-state-grid">
      <div className="demo-forms-state">
        <span className="demo-forms-state-label">Rest / L0</span>
        <CphField label="Collection" placeholder="e.g. Philosophy of science" />
      </div>
      <div className="demo-forms-state">
        <span className="demo-forms-state-label">Focus</span>
        <CphField label="Researcher" defaultValue="Ada Mercer" />
      </div>
      <div className="demo-forms-state">
        <span className="demo-forms-state-label">Error</span>
        <CphField
          label="Publication year"
          defaultValue="20"
          validate={(value: string) =>
            /^\d{4}$/.test(value) && Number(value) >= 1400 && Number(value) <= 2025
              ? true
              : "Enter a four-digit year between 1400 and 2025."
          }
        />
      </div>
      <div className="demo-forms-state">
        <span className="demo-forms-state-label">Disabled</span>
        <CphField
          label="Accession number"
          defaultValue="Assigned after save"
          isDisabled
          isReadOnly
        />
      </div>
    </div>
  );
}

function InlinePreferencesFields({
  form,
}: Readonly<{ form: CphFormApi<Preferences> }>): ReactElement {
  const keyword = useCphField(form, "keyword");
  return (
    <CphFieldRow>
      <CphField {...keyword.props} label="Default keyword" />
      <form.Field name="owner">
        {(field) => (
          <CphSelect
            label="Default owner"
            options={ownerOptions}
            value={field.state.value}
            onChange={(key) => {
              if (typeof key === "string") field.handleChange(key);
            }}
            onBlur={() => field.handleBlur()}
          />
        )}
      </form.Field>
    </CphFieldRow>
  );
}

function InlinePreferencesForm(): ReactElement {
  return (
    <CphForm<Preferences>
      defaultValues={preferences}
      onSubmit={() => undefined}
      autosave={{
        onSave: () =>
          new Promise<void>((resolve) => {
            setTimeout(resolve, 650);
          }),
      }}
      hideErrorSummary
      hideActions
      hideSaveIndicator
    >
      {(form, { autosave }) => (
        <div className="demo-forms-autosave-card">
          <div className="demo-forms-autosave-heading">
            <div>
              <span className="cph-eyebrow">Quick edit</span>
              <h3>Index preferences</h3>
            </div>
            <CphSaveIndicator
              state={autosave.state}
              {...(autosave.errorMessage === undefined
                ? {}
                : { errorMessage: autosave.errorMessage })}
            />
          </div>
          <InlinePreferencesFields form={form} />
        </div>
      )}
    </CphForm>
  );
}

function InquiryTitleField({ form }: Readonly<{ form: CphFormApi<InquiryValues> }>): ReactElement {
  const title = useCphField(form, "title", {
    validators: [required("Add a working title before saving the inquiry.")],
  });
  return (
    <CphField
      {...title.props}
      label="Working title"
      marker="required"
      help="A concise phrase that distinguishes this inquiry in the register."
      placeholder="e.g. The observable roots of civic order"
    />
  );
}

function InquiryEmailField({ form }: Readonly<{ form: CphFormApi<InquiryValues> }>): ReactElement {
  const contact = useCphField(form, "email", {
    validators: [
      required("Add a contact email so collaborators can reach the lead."),
      email("Enter a complete address, such as name@institution.org."),
    ],
  });
  return (
    <CphField
      {...contact.props}
      label="Lead researcher email"
      marker="required"
      placeholder="e.g. name@institution.org"
    />
  );
}

function InquiryAbstractField({
  form,
}: Readonly<{ form: CphFormApi<InquiryValues> }>): ReactElement {
  const abstract = useCphField(form, "abstract", {
    validators: [required("Add a short abstract describing the question you will investigate.")],
  });
  return (
    <CphTextarea
      {...abstract.props}
      label="Abstract"
      marker="required"
      help="Two or three sentences is enough. You can refine this before publication."
      placeholder="e.g. This inquiry traces how observational methods shaped…"
      rows={5}
    />
  );
}

function InquiryDatesField({ form }: Readonly<{ form: CphFormApi<InquiryValues> }>): ReactElement {
  return (
    <CphFieldRow>
      <form.Field name="start">
        {(field) => (
          <CphDateField
            id="start-field"
            label="Start date"
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            onBlur={field.handleBlur}
          />
        )}
      </form.Field>
      <form.Field name="end">
        {(field) => (
          <CphDateField
            id="end-field"
            label="Target end date"
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            onBlur={field.handleBlur}
          />
        )}
      </form.Field>
    </CphFieldRow>
  );
}

function InquiryScopeField({ form }: Readonly<{ form: CphFormApi<InquiryValues> }>): ReactElement {
  return (
    <form.Field name="scope">
      {(field) => (
        <CphSelect
          id="scope-field"
          label="Research scope"
          options={scopeOptions}
          value={field.state.value}
          onChange={(key) => {
            if (typeof key === "string") field.handleChange(key);
          }}
          onBlur={() => field.handleBlur()}
        />
      )}
    </form.Field>
  );
}

function InquiryAccessFields({
  form,
}: Readonly<{ form: CphFormApi<InquiryValues> }>): ReactElement {
  return (
    <CphFormSection eyebrow="Access & indexing">
      <form.Field name="visibility">
        {(field) => (
          <CphRadio
            legend="Visibility"
            options={visibilityOptions}
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={() => field.handleBlur()}
          />
        )}
      </form.Field>
      <CphCheckboxGroup legend="Indexing options">
        <form.Field name="citations">
          {(field) => (
            <CphCheckbox
              name="citations"
              label="Resolve citations automatically"
              description="Suggest matching records while sources are added."
              isSelected={field.state.value}
              onChange={field.handleChange}
              onBlur={() => field.handleBlur()}
            />
          )}
        </form.Field>
        <form.Field name="archive">
          {(field) => (
            <CphCheckbox
              name="archive"
              label="Search external archives"
              description="Include partner catalogues in discovery results."
              isSelected={field.state.value}
              onChange={field.handleChange}
              onBlur={() => field.handleBlur()}
            />
          )}
        </form.Field>
      </CphCheckboxGroup>
    </CphFormSection>
  );
}

function ExplicitSaveForm(): ReactElement {
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <div className="demo-forms-step-header">
        <div>
          <span className="cph-eyebrow">Inquiry draft</span>
          <h2>Describe the inquiry</h2>
        </div>
        <CphStepIndicator steps={inquirySteps} current={1} hideCount />
      </div>
      <CphForm<InquiryValues>
        defaultValues={inquiryDefaults}
        onSubmit={() => {
          setSubmitted(true);
        }}
        submitLabel="Save & continue"
        onDiscard={() => {
          window.location.hash = "";
        }}
        confirmDiscard
        className="demo-forms-long-form"
        validators={{
          onSubmit: ({ value }) => {
            if (isEndBeforeStart(value.start, value.end)) {
              return {
                fields: { end: "Choose an end date that falls after the start date." },
              };
            }
            return undefined;
          },
        }}
      >
        {(form) => (
          <>
            <CphFormSection eyebrow="Inquiry record">
              <div className="demo-forms-field-stack">
                <InquiryTitleField form={form} />
                <InquiryEmailField form={form} />
                <InquiryDatesField form={form} />
                <InquiryScopeField form={form} />
                <InquiryAbstractField form={form} />
              </div>
            </CphFormSection>
            <InquiryAccessFields form={form} />
            {submitted && (
              <output className="demo-forms-submit-message demo-forms-submit-message--success">
                <Check size={16} aria-hidden="true" />
                <span>
                  <strong>Inquiry saved.</strong> Your draft is ready for review.
                </span>
              </output>
            )}
          </>
        )}
      </CphForm>
    </>
  );
}

export function FormsPage(): ReactElement {
  const appearance = readAppearance();

  return (
    <CphProvider defaultTheme={appearance.theme} defaultDensity={appearance.density}>
      <div className="demo-forms-page">
        <CphMasthead
          brand={{
            mark: "K",
            name: "Kepler",
            subtitle: "Knowledge Systems",
            href: "#",
          }}
          navItems={navItems}
          navLabel="Demo sections"
          selectedId="forms"
          onSelect={(id) => {
            window.location.hash = id === "dashboard" ? "" : id;
          }}
          actions={
            <>
              <CphDensityToggle />
              <CphThemeToggle />
            </>
          }
        />

        <main className="demo-forms-main">
          <CphPageHeading
            className="demo-forms-hero"
            size="hero"
            eyebrow="Colophon / Component library 02"
            title="Forms for thoughtful work."
            description="A field system for gathering research without interrupting it. Calm at rest, precise in response, and explicit about what has—or has not—been saved."
            actions={
              <dl className="demo-forms-index">
                <div>
                  <dt>Depth</dt>
                  <dd>L0—L2</dd>
                </div>
                <div>
                  <dt>Touch</dt>
                  <dd>44 min</dd>
                </div>
                <div>
                  <dt>Motion</dt>
                  <dd>120—300</dd>
                </div>
              </dl>
            }
          />

          <div className="demo-forms-layout">
            <CphTableOfContents
              className="demo-forms-toc"
              items={tocItems}
              onSelect={(event, item) => {
                // Keep the current route; scroll to the target section instead
                // of letting the anchor navigation change the hash.
                event.preventDefault();
                document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
              }}
            />
            <div className="demo-forms-specimens">
              <section className="demo-forms-specimen" id="field-anatomy">
                <CphSectionHeading
                  index="01 / Field anatomy"
                  title="The field, composed"
                  description="Labels remain visible. Help precedes the control; examples belong in placeholders."
                />
                <SourceTitleSpecimen />
              </section>

              <section className="demo-forms-specimen" id="field-states">
                <CphSectionHeading
                  index="02 / Input states"
                  title="Quiet until needed"
                  description="Color carries urgency, while text and icons carry meaning."
                />
                <FieldStatesSpecimens />
              </section>

              <section className="demo-forms-specimen" id="autosave">
                <CphSectionHeading
                  index="03 / Saving pattern"
                  title="Autosave"
                  description="For reversible, low-stakes changes. Feedback stays close to the edited field."
                />
                <InlinePreferencesForm />
              </section>

              <section className="demo-forms-specimen" id="explicit-save">
                <CphSectionHeading
                  index="04 / Saving pattern"
                  title="Explicit save"
                  description="Consequential work remains a draft until explicitly saved."
                />
                <ExplicitSaveForm />
              </section>
            </div>
          </div>
        </main>
        <footer className="demo-forms-footer">
          <span>Colophon forms · v1.4</span>
          <span>Kepler Knowledge Systems</span>
        </footer>
      </div>
    </CphProvider>
  );
}
