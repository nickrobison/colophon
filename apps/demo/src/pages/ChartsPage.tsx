/** @packageDocumentation Demo charts page hosting the Figma date and time primitives. */

import { CphMasthead, CphPageHeading } from "@nickrobison/colophon";
import { CphDateRangePicker, CphDateTimeSection, CphTimeField } from "@nickrobison/colophon-forms";
import { type ReactElement } from "react";

import { navItems, navigateToNavItem } from "../data";
import { DisplayDensityControl, DisplayThemeControl } from "../DisplayControls";

export function ChartsPage(): ReactElement {
  return (
    <div className="min-h-screen bg-cph-paper">
      <CphMasthead
        brand={{
          mark: "K",
          name: "Kepler",
          subtitle: "Knowledge Systems",
          onPress: () => navigateToNavItem("dashboard"),
        }}
        navItems={navItems}
        navLabel="Demo sections"
        selectedId="charts"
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
          eyebrow="Colophon / Component library 04"
          title="Evidence, made visible."
          description="Charts for reading change, comparison, composition, and connection without overstating the data."
        />

        <CphDateTimeSection className="mt-cph-10" />

        <section className="mt-cph-10 border-t border-cph-line pt-cph-8">
          <header className="mb-cph-6">
            <span className="font-cph-mono text-[0.75rem] font-medium tracking-[0.12em] text-cph-ink-faint uppercase">
              04 / Additional controls
            </span>
            <h2 className="mt-cph-2 font-cph-serif text-[1.5rem] font-medium text-cph-ink">
              Range and time
            </h2>
            <p className="mt-cph-2 max-w-160 text-cph-ink-soft">
              Choose an inclusive date span or enter a time of day.
            </p>
          </header>
          <div className="grid gap-cph-6 md:grid-cols-2">
            <CphDateRangePicker
              label="Review window"
              help="Choose start and end dates. Selection is inclusive."
              startName="reviewStart"
              endName="reviewEnd"
            />
            <CphTimeField
              label="Reminder time"
              help="Enter a time of day in 24-hour format."
              hourCycle={24}
              granularity="minute"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
