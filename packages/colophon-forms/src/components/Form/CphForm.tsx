import type { FormValidateOrFn } from "@tanstack/react-form";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";

import { CphErrorSummary, type CphErrorSummaryEntry } from "../ErrorSummary/CphErrorSummary";
import { CphFormActions, type CphFormActionsProps } from "../FormActions/CphFormActions";
import { CphSaveIndicator } from "../SaveIndicator/CphSaveIndicator";
import type { CphAutosaveResult } from "./useCphAutosave";
import { cphFieldId } from "./useCphField";
import {
  useCphForm,
  type CphFormApi,
  type CphFormAutosave,
  type CphFormValidators,
} from "./useCphForm";

/** Live autosave state passed as the second render-prop argument to `CphForm` children. */
export interface CphFormRenderState {
  readonly autosave: CphAutosaveResult;
}

export interface CphFormProps<TValues> {
  /** Seed values for the form. Also fixes the shape of every field name. */
  defaultValues: TValues;
  /** Called with the values once validation passes. */
  onSubmit: (values: TValues) => void | Promise<void>;
  /**
   * Inline validators. On submit, `schema` runs first, then `validators.onSubmit`;
   * both run even if either fails, and their form and field errors are combined.
   */
  validators?: CphFormValidators<TValues>;
  /**
   * Optional Standard Schema (e.g. a Zod schema) applied on submit.
   *
   * Uses TanStack's native Standard Schema support. When an inline submit
   * validator is also supplied, neither source takes precedence.
   */
  schema?: FormValidateOrFn<TValues>;
  /** Omit to disable autosave; pair with `explicitSave` for a manual-save form. */
  autosave?: CphFormAutosave<TValues>;
  /** Set true to suppress autosave even when `autosave` is supplied. */
  explicitSave?: boolean;
  /**
   * Render prop receiving the form instance and live autosave state. Use
   * `form.Field` to bind inputs and `form.Subscribe` to read `canSubmit` /
   * `isSubmitting` / `isDirty`; use `state.autosave` to render a custom
   * `CphSaveIndicator` in a card header when the footer indicator is hidden.
   */
  children: (form: CphFormApi<TValues>, state: CphFormRenderState) => ReactNode;
  /** Submit button label. */
  submitLabel?: string;
  /** Rendered as the footer's Back affordance when provided. Unless `confirmDiscard`
   * is enabled, callers must confirm before resetting or navigating away from unsaved changes. */
  onDiscard?: () => void;
  /** Opt in to dirty-edit confirmation. `true` uses "Discard unsaved changes?";
   * a string supplies custom copy. Defaults to `false`; clean forms never prompt. */
  confirmDiscard?: CphFormActionsProps["confirmDiscard"];
  /** Hide the error summary, e.g. for inline-only forms. */
  hideErrorSummary?: boolean;
  /** Suppress the `CphFormActions` footer for inline save patterns. */
  hideActions?: boolean;
  /** Suppress the automatic footer `CphSaveIndicator` so callers can place one in a header. */
  hideSaveIndicator?: boolean;
  /**
   * Maps a TanStack field name to the DOM id its error link should target.
   *
   * `CphErrorSummary` links to `#<fieldId>`. The default implements the
   * package convention, `<name>-field` — the same ids `useCphField` emits —
   * so summary links resolve without configuration. Supply this only when a
   * form's field ids deliberately differ.
   */
  getFieldId?: (fieldName: string) => string;
  className?: string;
}

interface ErrorCarrier {
  form?: unknown;
  fields?: unknown;
}

interface CphFormErrorSummaryRegionProps {
  entries: readonly CphErrorSummaryEntry[];
  errorSummaryId: string;
  focusRequest: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onFocusRequestReset: () => void;
}

function CphFormErrorSummaryRegion({
  entries,
  errorSummaryId,
  focusRequest,
  headingRef,
  onFocusRequestReset,
}: Readonly<CphFormErrorSummaryRegionProps>): ReactElement {
  const handledFocusRequest = useRef(0);
  useEffect(() => {
    if (entries.length === 0) {
      handledFocusRequest.current = 0;
      if (focusRequest !== 0) {
        onFocusRequestReset();
      }
      return;
    }
    if (focusRequest > 0 && focusRequest !== handledFocusRequest.current) {
      handledFocusRequest.current = focusRequest;
      headingRef.current?.focus();
    }
  }, [entries.length, focusRequest, headingRef, onFocusRequestReset]);

  return (
    <div id={errorSummaryId} tabIndex={-1}>
      <CphErrorSummary errors={entries} headingRef={headingRef} />
    </div>
  );
}

/**
 * Typed wrapper around `form.Subscribe` whose render prop receives the
 * selector's inferred state. Annotating the inline `form.Subscribe` callback
 * with a narrower tuple breaks consumer type inference; leaving it unannotated
 * fails where only TanStack's own declaration loses React's `ReactNode` type.
 */
function CphFormSubscribe<TValues, TSelected>({
  form,
  selector,
  children,
}: Readonly<{
  form: CphFormApi<TValues>;
  selector: (state: CphFormApi<TValues>["state"]) => TSelected;
  children: (state: TSelected) => ReactNode;
}>): ReactElement {
  return <form.Subscribe selector={selector}>{children}</form.Subscribe>;
}

function asMessage(value: unknown): string | undefined {
  if (typeof value === "string" && value !== "") return value;
  return undefined;
}

/** Appends a message to a field/summary entry, space-separated. */
function appendMessage(fieldErrors: Map<string, string>, id: string, message: string): void {
  fieldErrors.set(id, [fieldErrors.get(id), message].filter(Boolean).join(" "));
}

/** Reads a bare string message from a validator result. */
function asBareMessage(result: unknown): string | undefined {
  const direct = asMessage(result);
  if (direct !== undefined) return direct;
  return typeof result === "object"
    ? asMessage((result as { message?: unknown }).message)
    : undefined;
}

/** Normalizes a validator result into a form/fields carrier. */
function resolveCarrier(result: object): ErrorCarrier {
  return Object.values(result).every(Array.isArray) ? { fields: result } : (result as ErrorCarrier);
}

/** Adds a validator carrier's field and form errors to the summary map. */
function collectCarrierErrors(
  carrier: ErrorCarrier,
  fieldErrors: Map<string, string>,
  errorSummaryId: string,
  getFieldId: (fieldName: string) => string,
): void {
  // Per-field errors reported by a form-level validator.
  if (carrier.fields && typeof carrier.fields === "object") {
    for (const [name, value] of Object.entries(carrier.fields)) {
      const message = asErrorMessage(value);
      if (message !== undefined) {
        appendMessage(fieldErrors, name === "" ? errorSummaryId : getFieldId(name), message);
      }
    }
  }

  // Form-level errors reported by a form-level validator.
  const formMessage = asErrorMessage(carrier.form);
  if (formMessage !== undefined) {
    appendMessage(fieldErrors, errorSummaryId, formMessage);
  }
}

/**
 * Flattens one validator's return value into summary entries.
 *
 * A validator may return a bare string, a `FormValidationError` carrying
 * `form` and/or `fields`, or `undefined`. All three shapes reach here.
 */
function entriesFromValidatorResult(
  result: unknown,
  fieldErrors: Map<string, string>,
  errorSummaryId: string,
  getFieldId: (fieldName: string) => string,
): void {
  if (result === undefined || result === null) return;
  if (Array.isArray(result)) {
    for (const error of result) {
      entriesFromValidatorResult(error, fieldErrors, errorSummaryId, getFieldId);
    }
    return;
  }

  const bare = asBareMessage(result);
  if (bare !== undefined) {
    appendMessage(fieldErrors, errorSummaryId, bare);
    return;
  }

  if (typeof result !== "object") return;
  collectCarrierErrors(resolveCarrier(result), fieldErrors, errorSummaryId, getFieldId);
}

/**
 * Collects every visible error into `CphErrorSummary` order.
 *
 * Field errors win over form errors for the same field name so the more
 * specific message is the one shown. Iteration order of `fieldMeta` follows
 * insertion, which keeps the summary stable as the user moves through fields.
 */
/**
 * Normalises one entry of a field's `errors` array.
 *
 * TanStack's types declare `ValidationError`, but a validator returning a bare
 * string stores that string directly, so both shapes must be accepted.
 */
function asErrorMessage(error: unknown): string | undefined {
  if (Array.isArray(error)) {
    const messages = [...new Set(error.map(asErrorMessage).filter(Boolean))];
    return messages.length ? messages.join(" ") : undefined;
  }
  if (typeof error === "string") return error === "" ? undefined : error;
  if (error && typeof error === "object") {
    return (
      asMessage((error as { message?: unknown }).message) ??
      asErrorMessage((error as ErrorCarrier).form)
    );
  }
  return undefined;
}

function collectErrors(
  state: {
    fieldMeta?: Record<string, { errors?: unknown[] } | undefined>;
    errorMap?: Record<string, unknown>;
  },
  getFieldId: (fieldName: string) => string,
  errorSummaryId: string,
): CphErrorSummaryEntry[] {
  const fieldErrors = new Map<string, string>();

  for (const result of Object.values(state.errorMap ?? {})) {
    entriesFromValidatorResult(result, fieldErrors, errorSummaryId, getFieldId);
  }

  for (const [name, meta] of Object.entries(state.fieldMeta ?? {})) {
    const message = asErrorMessage(meta?.errors ?? []);
    if (message !== undefined) {
      if (name === "") {
        fieldErrors.set(
          errorSummaryId,
          [...new Set([fieldErrors.get(errorSummaryId), message])].filter(Boolean).join(" "),
        );
      } else {
        fieldErrors.set(getFieldId(name), message);
      }
    }
  }

  return [...fieldErrors].map(([fieldId, message]) => ({ fieldId, message }));
}

/**
 * Form wrapper binding TanStack Form to the Colophon primitives.
 *
 * Renders the fields, an error summary, a save indicator, and the action
 * footer. Fields are supplied by the caller through a render prop so this
 * component never dictates a form's layout.
 */
export function CphForm<TValues>(props: Readonly<CphFormProps<TValues>>): ReactElement {
  const {
    defaultValues,
    onSubmit,
    validators,
    schema,
    autosave,
    explicitSave = false,
    children,
    submitLabel = "Save",
    onDiscard,
    confirmDiscard = false,
    hideErrorSummary = false,
    hideActions = false,
    hideSaveIndicator = false,
    getFieldId = cphFieldId,
    className = "",
  } = props;

  const errorSummaryId = useId();
  const errorSummaryHeadingRef = useRef<HTMLHeadingElement>(null);
  const [errorFocusRequest, setErrorFocusRequest] = useState(0);
  const resetErrorFocusRequest = useCallback(() => setErrorFocusRequest(0), []);
  const { form, autosave: autosaveResult } = useCphForm<TValues>({
    defaultValues,
    onSubmit,
    ...(validators ? { validators } : {}),
    ...(schema ? { schema } : {}),
    ...(autosave ? { autosave } : {}),
    ...(explicitSave ? { explicitSave } : {}),
    onSubmitInvalid: () => setErrorFocusRequest((request) => request + 1),
  });

  return (
    <form
      className={`cph-form ${className}`}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
    >
      {!hideErrorSummary && (
        <CphFormSubscribe
          form={form}
          selector={(state) => [state.errorMap, state.fieldMeta] as const}
        >
          {([errorMap, fieldMeta]) => (
            <CphFormErrorSummaryRegion
              entries={collectErrors({ errorMap, fieldMeta }, getFieldId, errorSummaryId)}
              errorSummaryId={errorSummaryId}
              focusRequest={errorFocusRequest}
              headingRef={errorSummaryHeadingRef}
              onFocusRequestReset={resetErrorFocusRequest}
            />
          )}
        </CphFormSubscribe>
      )}

      {children(form as unknown as CphFormApi<TValues>, { autosave: autosaveResult })}

      {!hideSaveIndicator && (
        <CphSaveIndicator
          state={autosaveResult.state}
          {...(autosaveResult.errorMessage === undefined
            ? {}
            : { errorMessage: autosaveResult.errorMessage })}
        />
      )}

      {!hideActions && (
        <CphFormSubscribe
          form={form}
          selector={(state) => [state.isSubmitting, state.isDirty] as const}
        >
          {([isSubmitting, isDirty]) => (
            <CphFormActions
              isDirty={isDirty}
              isSubmitting={isSubmitting}
              {...(onDiscard === undefined ? {} : { onDiscard })}
              confirmDiscard={confirmDiscard}
              submitLabel={submitLabel}
            />
          )}
        </CphFormSubscribe>
      )}
    </form>
  );
}
