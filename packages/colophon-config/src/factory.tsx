import type { ComponentType, ReactNode } from "react";

/**
 * Creates a configured component from `Component` with the props in
 * `locked` removed from the consumer-facing props.
 *
 * The locked values are still passed to the source component; they are
 * simply not accepted from the consumer.
 *
 * Limitation: the wrapper is a plain (non-generic) function component.
 * Generic component signatures of the source are not preserved.
 *
 * Refs are forwarded: React 19 passes refs as props, so they flow
 * through the merged props.
 */
export function createConfiguredComponent<P, L extends Partial<P>>(
  Component: ComponentType<P>,
  locked: L,
): ComponentType<Omit<P, keyof L>> {
  function ConfiguredComponent(props: Omit<P, keyof L>) {
    const merged = { ...props, ...locked } as P;
    return (Component as (props: P) => ReactNode)(merged);
  }
  const displayName = (Component as { displayName?: string }).displayName ?? "Component";
  ConfiguredComponent.displayName = displayName;
  return ConfiguredComponent as unknown as ComponentType<Omit<P, keyof L>>;
}
