import {
  CphAppShell,
  CphButton,
  CphInquiryCard,
  CphIcon,
  CphInsightPanel,
  CphKnowledgeGraph,
  CphPanel,
  CphProvider,
  CphSearch,
  CphSignalTile,
  CphSyncStatus,
  CphTopicList,
  CphInquiryRegister,
  type CphDensity,
  type CphTheme,
} from "@nickrobison/colophon";
import { CphLocalStorageAdapter, CphConfigProvider } from "@nickrobison/colophon-config";
import { CphNotificationCenter, CphToaster } from "@nickrobison/colophon-notifications";
import { useState } from "react";

import { graphEdges, graphNodes, navItems, rows, signals, topics } from "./data";
import { DisplayDensityControl, DisplayThemeControl } from "./DisplayControls";
import { domains } from "./domains";

const storage = new CphLocalStorageAdapter();

function readParams() {
  const q = new URLSearchParams(window.location.search);
  const theme = q.get("theme");
  const density = q.get("density");
  const view = q.get("view");
  return {
    theme: (theme === "dark" ? "dark" : "light") as CphTheme,
    density: (density === "compact" || density === "dense" ? density : "comfortable") as CphDensity,
    view: (view === "table" ? "table" : "cards") as "cards" | "table",
  };
}

function PageHeading() {
  return (
    <div className="cph-page-heading">
      <div>
        <span className="cph-eyebrow">Research intelligence / 04 June 2025</span>
        <h1>The shape of your knowledge.</h1>
        <p>Trace the ideas, people, and evidence moving through your research corpus.</p>
      </div>
      <div className="flex border-b border-cph-line-dark" aria-label="Select time period">
        {["30 days", "Quarter", "All time"].map((p) => (
          <button
            key={p}
            type="button"
            className="min-h-9 border-0 bg-transparent px-cph-3 py-cph-2 font-cph-mono text-[0.58rem] text-cph-ink-faint uppercase hover:text-cph-ink"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function Signals() {
  return (
    <div className="mt-cph-10 grid grid-cols-4 gap-px bg-cph-line max-[820px]:grid-cols-2">
      {signals.map((s) => (
        <CphSignalTile
          key={s.mark}
          mark={s.mark}
          value={s.value}
          delta={s.delta}
          label={s.label}
          {...(s.urgent === undefined ? {} : { urgent: s.urgent })}
        />
      ))}
    </div>
  );
}

function GraphPanel() {
  return (
    <CphPanel
      heading={
        <div>
          <span className="cph-eyebrow">Concept topology</span>
          <h2>Intellectual lineages</h2>
        </div>
      }
      footer={
        <>
          <span>Displaying 10 of 2,941 concepts</span>
          <CphButton variant="text">
            Open graph explorer <CphIcon name="arrow" size={15} />
          </CphButton>
        </>
      }
    >
      <div className="relative overflow-x-auto max-[820px]:scrollbar-thin" data-testid="graph-wrap">
        <CphKnowledgeGraph
          nodes={graphNodes}
          edges={graphEdges}
          label="Knowledge graph: intellectual lineages connecting Empiricism, Bacon, Rationalism, Enlightenment, Hume, Skepticism, Rousseau, Social Contract, Deism, and Kant"
        />
        <div
          className="absolute top-cph-5 right-cph-5 flex items-center gap-cph-2 border border-cph-line bg-cph-paper-raised px-cph-3 py-cph-2 text-[0.72rem] text-cph-ink-soft italic"
          data-testid="graph-annotation"
        >
          <span className="text-cph-accent-dark">
            <CphIcon name="spark" size={15} />
          </span>
          <span>
            <strong className="font-medium text-cph-ink">12 new links</strong> inferred this week
          </span>
        </div>
      </div>
      <div className="cph-legend">
        <span>
          <i className="cph-graph__dot cph-graph__dot--primary" aria-hidden="true" />
          {"Highlighted cluster"}
        </span>
        <span>
          <i className="cph-graph__dot" aria-hidden="true" />
          {"Adjacent concept"}
        </span>
      </div>
    </CphPanel>
  );
}

function TopicsPanel() {
  return (
    <CphPanel
      heading={
        <div>
          <span className="cph-eyebrow">Corpus composition</span>
          <h2>Dominant fields</h2>
        </div>
      }
    >
      <CphTopicList ariaLabel="Dominant fields" items={topics} />
    </CphPanel>
  );
}

function InquiryPanel({ initialView = "cards" }: Readonly<{ initialView?: "cards" | "table" }>) {
  const [view, setView] = useState<"cards" | "table">(initialView);
  return (
    <CphPanel
      className="cph-panel--full"
      heading={
        <div>
          <span className="cph-eyebrow">Active scholarship</span>
          <h2>Inquiry register</h2>
          <p className="text-[0.82rem] text-cph-ink-soft italic">
            A working ledger of research moving from collection to publication.
          </p>
        </div>
      }
      footer={
        <>
          <span>Showing 4 of 17 active inquiries</span>
          <CphButton variant="text">
            View all inquiries <CphIcon name="arrow" size={13} />
          </CphButton>
        </>
      }
    >
      <div
        className="flex gap-cph-2 border border-cph-line bg-cph-paper p-cph-1"
        aria-label="Choose inquiry layout"
      >
        <CphButton variant="text" aria-pressed={view === "cards"} onPress={() => setView("cards")}>
          <CphIcon name="grid" size={16} />
          <span>Cards</span>
        </CphButton>
        <CphButton variant="text" aria-pressed={view === "table"} onPress={() => setView("table")}>
          <CphIcon name="list" size={16} />
          <span>Table</span>
        </CphButton>
      </div>
      {view === "cards" ? (
        <div className="grid grid-cols-2 gap-cph-4 max-[1100px]:grid-cols-1">
          {rows.map((r, i) => (
            <CphInquiryCard
              key={r.id}
              id={r.id}
              title={r.inquiry}
              owner={r.owner}
              sources={r.sources}
              stageLabel={r.stageLabel}
              note={r.note}
              concepts={r.concepts}
              featured={i === 0}
            />
          ))}
        </div>
      ) : (
        <CphInquiryRegister rows={rows} />
      )}
    </CphPanel>
  );
}

export function App() {
  const initial = readParams();
  const seedConfig = {
    core: { theme: initial.theme, density: initial.density },
  };
  return (
    <CphConfigProvider domains={domains} config={seedConfig} storage={storage}>
      <CphProvider>
        <CphAppShell
          sidebar={{
            brand: { mark: "K", name: "Kepler", subtitle: "Knowledge Systems" },
            sectionTitle: "Workspace",
            navItems,
            note: {
              index: "Nº 04",
              quote: "Knowledge is a network, not a filing cabinet.",
              caption: "Current research principle",
            },
            profile: { initials: "AM", name: "Dr. Ada Mercer", role: "Research Fellow" },
            defaultSelectedId: "overview",
          }}
          bottomNav={{ items: navItems }}
          topBarLeading={<CphSearch onSubmit={() => {}} />}
          topBarActions={
            <>
              <CphSyncStatus className="max-[820px]:hidden" tone="positive">
                Index synced 4m ago
              </CphSyncStatus>
              <CphNotificationCenter />
              <CphToaster />
              <div className="max-[820px]:hidden">
                <DisplayDensityControl />
              </div>
              <DisplayThemeControl />
              <CphButton variant="primary">
                <span className="max-[820px]:sr-only">New inquiry</span>
                <CphIcon name="arrow" size={16} />
              </CphButton>
            </>
          }
        >
          <PageHeading />
          <Signals />
          <div className="cph-dashboard-grid">
            <GraphPanel />
            <CphInsightPanel
              title="An emerging connection"
              brief="16 citations share vocabulary around order, utility, and observable cause."
              actionLabel="Examine 24 connections"
            >
              <p>
                References to <em>natural order</em> increasingly bridge your work on Enlightenment
                epistemology and early political economy.
              </p>
            </CphInsightPanel>
            <TopicsPanel />
            <InquiryPanel initialView={initial.view} />
          </div>
        </CphAppShell>
      </CphProvider>
    </CphConfigProvider>
  );
}
