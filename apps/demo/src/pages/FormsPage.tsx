/** @packageDocumentation Legacy unrouted demo forms page matching the Figma forms specimen. */

import {
  CphMasthead,
  CphPageHeading,
  CphSectionHeading,
  CphTableOfContents,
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

import { navItems, navigateToNavItem } from "../data";
import { DisplayDensityControl, DisplayThemeControl } from "../DisplayControls";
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

const tocItems = [
  { id: "field-anatomy", label: "01 · Field anatomy" },
  { id: "field-states", label: "02 · States" },
  { id: "autosave", label: "03 · Autosave" },
  { id: "explicit-save", label: "04 · Explicit save" },
];

function SourceTitleSpecimen() {
  return (
    <div className="max-w-176 border border-cph-line bg-cph-paper-raised p-cph-8">
      <CphField
        label="Source title"
        help="Use the title as it appears in the source catalogue."
        marker="optional"
        placeholder="e.g. The Structure of Scientific Revolutions"
      />
      <p className="mt-cph-6 flex flex-wrap items-center gap-cph-2 font-cph-mono text-[0.56rem] tracking-wider text-cph-ink-faint uppercase">
        <span className="text-cph-accent-dark">01</span> Label &amp; marker{" "}
        <i className="inline-block h-px w-5 bg-cph-line-dark" />
        <span className="text-cph-accent-dark">02</span> Help text{" "}
        <i className="inline-block h-px w-5 bg-cph-line-dark" />
        <span className="text-cph-accent-dark">03</span> L0 control
      </p>
    </div>
  );
}

function FieldStatesSpecimens() {
  return (
    <div className="grid grid-cols-2 gap-cph-8 max-[600px]:grid-cols-1">
      <div>
        <span className="mb-cph-3 block font-cph-mono text-[0.56rem] tracking-[0.06em] text-cph-ink-faint uppercase">
          Rest / L0
        </span>
        <CphField label="Collection" placeholder="e.g. Philosophy of science" />
      </div>
      <div>
        <span className="mb-cph-3 block font-cph-mono text-[0.56rem] tracking-[0.06em] text-cph-ink-faint uppercase">
          Focus
        </span>
        <CphField
          label="Researcher"
          defaultValue="Ada Mercer"
          inputClassName="border-cph-accent ring-4 ring-cph-accent/20"
        />
      </div>
      <div>
        <span className="mb-cph-3 block font-cph-mono text-[0.56rem] tracking-[0.06em] text-cph-ink-faint uppercase">
          Error
        </span>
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
      <div>
        <span className="mb-cph-3 block font-cph-mono text-[0.56rem] tracking-[0.06em] text-cph-ink-faint uppercase">
          Disabled
        </span>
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
        <div className="max-w-176 border border-cph-line bg-cph-paper-raised p-cph-6 shadow-cph-l1">
          <div className="mb-cph-5 flex items-start justify-between gap-cph-4">
            <div>
              <span className="cph-eyebrow">Quick edit</span>
              <h3 className="mt-cph-1 text-[1.5rem] font-medium">Index preferences</h3>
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
      <div className="flex flex-wrap items-start justify-between gap-cph-6">
        <div>
          <span className="cph-eyebrow">Inquiry draft</span>
          <h2 className="mt-cph-2 text-[2rem] font-medium tracking-[-0.02em]">
            Describe the inquiry
          </h2>
        </div>
        <CphStepIndicator steps={inquirySteps} current={1} hideCount />
      </div>
      <CphForm<InquiryValues>
        defaultValues={inquiryDefaults}
        onSubmit={() => {
          setSubmitted(true);
        }}
        submitLabel="Save & continue"
        onDiscard={() => navigateToNavItem("dashboard")}
        confirmDiscard
        className="max-w-232"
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
              <div className="flex flex-col gap-(--cph-field-gap)">
                <InquiryTitleField form={form} />
                <InquiryEmailField form={form} />
                <InquiryDatesField form={form} />
                <InquiryScopeField form={form} />
                <InquiryAbstractField form={form} />
              </div>
            </CphFormSection>
            <InquiryAccessFields form={form} />
            {submitted && (
              <output className="my-cph-4 flex items-center gap-cph-3 border border-cph-success-border bg-cph-success-soft px-cph-4 py-cph-3 font-cph-sans text-[0.86rem] text-cph-success">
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
  return (
    <div className="min-h-screen bg-cph-paper">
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
        onSelect={navigateToNavItem}
        actions={
          <>
            <DisplayDensityControl />
            <DisplayThemeControl />
          </>
        }
      />

      <main className="mx-auto w-full max-w-376 px-cph-10 pb-cph-10 max-[900px]:px-cph-5 max-[900px]:pb-cph-8 max-[600px]:px-cph-4 max-[600px]:pb-cph-6">
        <CphPageHeading
          className="items-end border-b border-cph-line-dark pt-cph-10 pb-cph-8"
          size="hero"
          eyebrow="Colophon / Component library 02"
          title="Forms for thoughtful work."
          description="A field system for gathering research without interrupting it. Calm at rest, precise in response, and explicit about what has—or has not—been saved."
          actions={
            <dl className="m-0 grid grid-cols-[repeat(3,auto)] border-t border-cph-line max-[900px]:w-fit">
              <div className="min-w-26 border-b border-cph-line px-cph-4 py-cph-3">
                <dt className="font-cph-mono text-[0.54rem] tracking-[0.08em] text-cph-ink-faint uppercase">
                  Depth
                </dt>
                <dd className="mx-0 mt-cph-1 mb-0 font-cph-mono text-[0.72rem]">L0—L2</dd>
              </div>
              <div className="min-w-26 border-b border-cph-line px-cph-4 py-cph-3">
                <dt className="font-cph-mono text-[0.54rem] tracking-[0.08em] text-cph-ink-faint uppercase">
                  Touch
                </dt>
                <dd className="mx-0 mt-cph-1 mb-0 font-cph-mono text-[0.72rem]">44 min</dd>
              </div>
              <div className="min-w-26 border-b border-cph-line px-cph-4 py-cph-3">
                <dt className="font-cph-mono text-[0.54rem] tracking-[0.08em] text-cph-ink-faint uppercase">
                  Motion
                </dt>
                <dd className="mx-0 mt-cph-1 mb-0 font-cph-mono text-[0.72rem]">120—300</dd>
              </div>
            </dl>
          }
        />

        <div className="grid grid-cols-[12rem_minmax(0,1fr)] gap-[clamp(3rem,8vw,8rem)] pt-cph-8 pb-cph-10 max-[900px]:grid-cols-1">
          <CphTableOfContents
            className="max-[900px]:hidden"
            items={tocItems}
            onSelect={(event, item) => {
              // Keep the current route; scroll to the target section instead
              // of letting the anchor navigation change the hash.
              event.preventDefault();
              document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
            }}
          />
          <div className="min-w-0">
            <section className="scroll-mt-26 pb-cph-10" id="field-anatomy">
              <CphSectionHeading
                index="01 / Field anatomy"
                title="The field, composed"
                description="Labels remain visible. Help precedes the control; examples belong in placeholders."
              />
              <SourceTitleSpecimen />
            </section>

            <section
              className="scroll-mt-26 border-t border-cph-line pt-cph-8 pb-cph-10"
              id="field-states"
            >
              <CphSectionHeading
                index="02 / Input states"
                title="Quiet until needed"
                description="Color carries urgency, while text and icons carry meaning."
              />
              <FieldStatesSpecimens />
            </section>

            <section
              className="scroll-mt-26 border-t border-cph-line pt-cph-8 pb-cph-10"
              id="autosave"
            >
              <CphSectionHeading
                index="03 / Saving pattern"
                title="Autosave"
                description="For reversible, low-stakes changes. Feedback stays close to the edited field."
              />
              <InlinePreferencesForm />
            </section>

            <section
              className="scroll-mt-26 border-t border-cph-line pt-cph-8 pb-cph-10"
              id="explicit-save"
            >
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
      <footer className="flex items-center justify-between gap-cph-4 border-t border-cph-line px-cph-10 py-cph-6 font-cph-mono text-[0.58rem] tracking-[0.06em] text-cph-ink-faint uppercase max-[600px]:flex-col max-[600px]:items-start max-[600px]:p-cph-4">
        <span>Colophon forms · v1.4</span>
        <span>Kepler Knowledge Systems</span>
      </footer>
    </div>
  );
}
