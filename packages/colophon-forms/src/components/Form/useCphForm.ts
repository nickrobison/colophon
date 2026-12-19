import {
  useForm,
  isGlobalFormValidationError,
  isStandardSchemaValidator,
  type FormValidateFn,
  type FormValidateOrFn,
  type FormAsyncValidateOrFn,
  type ReactFormExtendedApi,
} from "@tanstack/react-form";

import { useCphAutosave, type CphAutosaveResult } from "./useCphAutosave";

/**
 * The form instance handed to `CphForm` children and returned by `useCphForm`.
 *
 * The validator generics are widened because validators are forwarded
 * dynamically and cannot be known at the type level. This mirrors TanStack's
 * own `AnyFormApi` convention; `TValues` stays precise so `form.Field` and
 * `defaultValues` remain fully typed at the call site.
 */
export type CphFormApi<TValues> =
  // oxlint-disable typescript/no-explicit-any -- the eleven validator generics
  // must be widened as a block; see the note above.
  ReactFormExtendedApi<TValues, any, any, any, any, any, any, any, any, any, any, any>;

export interface CphFormValidators<TValues> {
  onChange?: FormValidateOrFn<TValues>;
  onBlur?: FormValidateOrFn<TValues>;
  onSubmit?: FormValidateOrFn<TValues>;
  onSubmitAsync?: FormAsyncValidateOrFn<TValues>;
}

export interface CphFormAutosave<TValues> {
  /**
   * Persists the form values. Return a promise that settles after the write
   * completes: autosaves are serialized per form and pending edits coalesce to
   * the latest values. Rejecting surfaces the `"error"` save state.
   */
  onSave: (values: TValues) => void | Promise<void>;
}

export interface UseCphFormOptions<TValues> {
  /** Seed values for the form. Also fixes the shape of every field name. */
  defaultValues: TValues;
  /** Called with the values once validation passes. */
  onSubmit: (values: TValues) => void | Promise<void>;
  /** Inline validators. On submit, `schema` runs first, then `validators.onSubmit`. */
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
  /** Called when submission fails validation; CphForm uses this to focus the error summary. */
  onSubmitInvalid?: () => void;
}

export interface UseCphFormResult<TValues> {
  /** The TanStack form instance. Pass it to `useCphField` or render `form.Field`. */
  form: CphFormApi<TValues>;
  /** Save state for `CphSaveIndicator`; idle unless `autosave` is supplied. */
  autosave: CphAutosaveResult;
}

/** Appends a message to an existing field/summary entry, space-separated. */
function appendFieldMessage(
  fieldErrors: Map<string, unknown[]>,
  name: string,
  error: unknown,
): void {
  fieldErrors.set(name, [...(fieldErrors.get(name) ?? []), error].flat());
}

/** Normalizes a non-global validator result into a form error. */
function normalizeFormResult(result: unknown): unknown {
  return typeof result === "object" && result !== null && "form" in result
    ? { form: (result as { form: unknown }).form, fields: {} }
    : result;
}

/** Records one field (or root) error from a global validation error. */
function appendGlobalFieldError(
  name: string,
  error: unknown,
  formError: unknown,
  formErrors: unknown[],
  fieldErrors: Map<string, unknown[]>,
): void {
  if (name !== "") {
    appendFieldMessage(fieldErrors, name, error);
    return;
  }
  // Root issues must not create a phantom field that cannot clear on edits.
  const mirroredInForm =
    formError !== undefined &&
    formError !== null &&
    typeof formError === "object" &&
    Object.hasOwn(formError, "");
  if (!mirroredInForm) {
    formErrors.push({ fields: { "": error } });
  }
}

/** Flattens one validator result into the form and field error collections. */
function appendValidationErrors(
  result: unknown,
  formErrors: unknown[],
  fieldErrors: Map<string, unknown[]>,
): void {
  if (!isGlobalFormValidationError(result)) {
    formErrors.push(normalizeFormResult(result));
    return;
  }
  if (result.form) {
    formErrors.push(result.form);
  }
  for (const [name, error] of Object.entries(result.fields ?? {})) {
    if (error) {
      appendGlobalFieldError(name, error, result.form, formErrors, fieldErrors);
    }
  }
}

function composeSubmitValidators<TValues>(
  schema: FormValidateOrFn<TValues>,
  inline: FormValidateOrFn<TValues>,
): FormValidateFn<TValues> {
  return (context) => {
    // Standard Schema implementations may be callable, so the schema check must
    // win over the function check; otherwise they are invoked with the validator
    // context and their issues are lost.
    const results = [schema, inline].map((validator) =>
      isStandardSchemaValidator(validator)
        ? context.formApi.parseValuesWithSchema(validator)
        : validator(context),
    );
    const failures = results.filter(Boolean);
    if (failures.length === 0) return undefined;

    const formErrors: unknown[] = [];
    const fieldErrors = new Map<string, unknown[]>();
    for (const result of failures) {
      appendValidationErrors(result, formErrors, fieldErrors);
    }
    return {
      form: formErrors.length ? formErrors : undefined,
      fields: Object.fromEntries(fieldErrors),
    };
  };
}

/**
 * Owns the single `useForm` wiring for the package: TanStack's form plus the
 * Colophon defaults — Standard Schema composition with inline validators, and
 * serialized debounced autosave.
 *
 * Use it directly when the form instance must live outside `CphForm`'s render
 * prop (a submit button in a parent header, programmatic submission); otherwise
 * `CphForm` wraps it and adds the error summary and action footer.
 */
export function useCphForm<TValues>(
  options: UseCphFormOptions<TValues>,
): UseCphFormResult<TValues> {
  const {
    defaultValues,
    onSubmit,
    validators,
    schema,
    autosave,
    explicitSave = false,
    onSubmitInvalid,
  } = options;

  const form = useForm({
    defaultValues,
    validators: {
      ...validators,
      ...(schema
        ? {
            onSubmit: validators?.onSubmit
              ? composeSubmitValidators(schema, validators.onSubmit)
              : schema,
          }
        : {}),
    },
    onSubmit: async ({ value }: { value: TValues }) => {
      await onSubmit(value);
    },
    onSubmitInvalid: () => {
      onSubmitInvalid?.();
    },
  });

  const autosaveResult = useCphAutosave<TValues>({
    form,
    onSave: autosave?.onSave ?? (() => undefined),
    enabled: Boolean(autosave) && !explicitSave,
  });

  return { form: form as unknown as CphFormApi<TValues>, autosave: autosaveResult };
}
