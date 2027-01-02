import { deepmerge } from "deepmerge-ts";
import { freeze } from "immer";
import {
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { z } from "zod";

import { CphConfigContext, type CphConfigContextValue } from "./context";
import type {
  CphConfigDomain,
  CphDomainPreferenceInput,
  CphDomainPreferenceOutput,
} from "./domain";
import { isRecord } from "./isRecord";
import type { CphPreferenceStorage } from "./preferences";
import type { CphConfigRegistry } from "./registry";
import { resolveConfig, formatZodError, type CphPreferenceValues } from "./resolve";
import type { CphConfigInput, CphResolvedConfig } from "./types";

export interface CphConfigOverrideProps<P extends keyof CphConfigRegistry> {
  readonly domain: P;
  readonly value: z.input<CphConfigRegistry[P]["schema"]>;
  readonly children?: ReactNode;
}

/**
 * Declares a scoped override for a domain, applying only inside its
 * subtree. Nested overrides win over outer ones.
 */
export function CphConfigOverride<P extends keyof CphConfigRegistry>(
  props: CphConfigOverrideProps<P>,
) {
  const context = useContext(CphConfigContext);
  const scoped = useMemo((): CphConfigContextValue | null => {
    if (context === null) return null;
    const current = context.resolved[props.domain];
    // Deep merge preserves sibling keys when the override is partial;
    // the override wins for scalar leaves.
    const merged = deepmerge(current as Record<string, unknown>, props.value);
    const domainDef = context.domains[props.domain];
    const parsed = domainDef.schema.safeParse(merged);
    if (!parsed.success) {
      throw new Error(formatZodError(props.domain, parsed.error));
    }
    return {
      ...context,
      resolved: freeze({ ...context.resolved, [props.domain]: parsed.data }) as CphResolvedConfig,
    };
  }, [context, props.domain, props.value]);

  if (scoped === null) {
    const nodeEnv = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
      ?.NODE_ENV;
    if (nodeEnv !== "production") {
      console.warn(
        "CphConfigOverride used outside a CphConfigProvider; the override will not apply.",
      );
    }
    return <>{props.children}</>;
  }
  return <CphConfigContext.Provider value={scoped}>{props.children}</CphConfigContext.Provider>;
}

export interface CphConfigProviderProps {
  readonly domains: Readonly<Record<keyof CphConfigRegistry, CphConfigDomain>>;
  readonly config?: Partial<CphConfigInput>;
  readonly storage?: CphPreferenceStorage;
  readonly children?: ReactNode;
}

/**
 * The root config provider. `domains` must contain every registered domain
 * (explicit registration). `config` and `storage` are optional.
 */
export function CphConfigProvider(props: CphConfigProviderProps) {
  const { domains, config, storage, children } = props;
  const [preferenceValues, setPreferenceValues] = useState<CphPreferenceValues>(
    {} as CphPreferenceValues,
  );
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (storage === undefined) return;
    let cancelled = false;
    storage
      .read()
      .then((raw) => {
        if (cancelled) return;
        if (!isRecord(raw)) {
          console.warn("Stored preferences must be a JSON object; ignoring stored values.");
          hydratedRef.current = true;
          return;
        }
        // Collected as unknown per key: a union-indexed write into
        // CphPreferenceValues is not expressible; the merged object is
        // cast once at the boundary below.
        const next: Record<string, unknown> = {};
        for (const key of Object.keys(domains) as Array<keyof CphConfigRegistry>) {
          const preferenceSchema = domains[key].preferences;
          if (preferenceSchema !== undefined && isRecord(raw[key])) {
            const parsed = preferenceSchema.safeParse(raw[key]);
            if (!parsed.success) {
              // Degrade gracefully: warn and skip this domain; the rest
              // still hydrate from storage.
              console.warn(
                `Invalid stored preference for domain "${key}":`,
                formatZodError(key, parsed.error),
              );
              continue;
            }
            next[key] = freeze(parsed.data as object, true);
          }
        }
        setPreferenceValues((current) => ({ ...current, ...next }) as CphPreferenceValues);
        hydratedRef.current = true;
      })
      .catch((error: unknown) => {
        // Never create an unhandled promise rejection; preferences
        // simply stay unset.
        console.error("Failed to read stored preferences.", error);
        hydratedRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, [domains, storage]);

  // Persist preference changes after hydration, so the adapter's stored
  // values are the single source of truth.
  useEffect(() => {
    if (storage === undefined || !hydratedRef.current) return;
    storage.write(preferenceValues).catch((error: unknown) => {
      console.error("Failed to write preferences.", error);
    });
  }, [storage, preferenceValues]);

  const resolved = useMemo(
    // Stryker disable next-line ArrayDeclaration
    () => resolveConfig(domains, config, preferenceValues, []),
    [domains, config, preferenceValues],
  );

  const setPreference = useCallback(
    <K extends keyof CphConfigRegistry>(domain: K, value: CphDomainPreferenceInput<K>): void => {
      const domainDef = domains[domain];
      const preferenceSchema = domainDef.preferences;
      if (preferenceSchema === undefined) {
        throw new Error(`Domain "${domain}" declares no preferences.`);
      }
      const parsed = preferenceSchema.safeParse(value);
      if (!parsed.success) {
        throw new Error(formatZodError(domain, parsed.error));
      }
      setPreferenceValues((current) => {
        const currentDomain = (current[domain] ?? {}) as Record<string, unknown>;
        const merged = { ...currentDomain, ...(parsed.data as Record<string, unknown>) };
        return {
          ...current,
          [domain]: freeze(merged as CphDomainPreferenceOutput<K>, true),
        };
      });
    },
    [domains],
  );

  const contextValue = useMemo<CphConfigContextValue>(
    () => ({ domains, resolved, preferences: preferenceValues, setPreference }),
    [domains, resolved, preferenceValues, setPreference],
  );

  return <CphConfigContext.Provider value={contextValue}>{children}</CphConfigContext.Provider>;
}
