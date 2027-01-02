/** @packageDocumentation Legacy unrouted demo dashboard reference page. */

import {
  CphAppShell,
  CphBadge,
  CphButton,
  CphInquiryCard,
  CphEvidenceLedger,
  CphIcon,
  CphInsightPanel,
  CphKnowledgeGraph,
  CphLegend,
  CphPageHeading,
  CphPanel,
  CphSearch,
  CphSignalTile,
  CphSyncStatus,
  CphInquiryRegister,
  CphTopicList,
  useCphDensity,
  durationFromMillis,
} from "@nickrobison/colophon";
import {
  CphNotificationCenter,
  CphToastBody,
  notify,
  recordNotification,
  type CphNotificationTone,
} from "@nickrobison/colophon-notifications";
import { useEffect, useState } from "react";

import {
  evidence,
  graphEdges,
  graphNodes,
  navItems,
  navigateToNavItem,
  rows,
  signals,
  topics,
} from "../data";
import { DisplayDensityControl, DisplayThemeControl } from "../DisplayControls";

const PERIODS = ["30 days", "Quarter", "All time"] as const;
type Period = (typeof PERIODS)[number];

const NOTIFICATION_COPY: Record<CphNotificationTone, { title: string; message: string }> = {
  info: {
    title: "Index update available",
    message: "Twenty-four new relationships are ready to review.",
  },
  success: {
    title: "Inquiry published",
    message: "The observable roots of civic order joined the shared corpus.",
  },
  warning: {
    title: "Review window closing",
    message: "Seven contested annotations are due by tomorrow.",
  },
  error: {
    title: "Archive sync interrupted",
    message: "Three source records could not be reconciled.",
  },
};

const NOTIFICATION_DOT_CLASS: Record<CphNotificationTone, string> = {
  info: "bg-cph-ink-soft",
  success: "bg-cph-success-dot",
  warning: "bg-cph-warning",
  error: "bg-cph-error",
};

const INITIAL_NOTIFICATIONS = [
  {
    id: "demo-101",
    tone: "warning" as const,
    title: "Review window closing",
    message: "Seven contested annotations are due by tomorrow.",
    time: "8 min ago",
    read: false,
  },
  {
    id: "demo-102",
    tone: "success" as const,
    title: "Import complete",
    message: "42 sources were added to Natural philosophy.",
    time: "36 min ago",
    read: false,
  },
  {
    id: "demo-103",
    tone: "info" as const,
    title: "Jon Bell mentioned you",
    message: "A note was added to Rousseau's natural citizen.",
    time: "Yesterday",
    read: true,
  },
];

type InquiryView = "cards" | "table";
type InquiryViewChoice = InquiryView | null;

function readInquiryView(): InquiryViewChoice {
  const view = new URLSearchParams(window.location.search).get("view");
  return view === "table" || view === "cards" ? view : null;
}

function PageHeading({
  period,
  onPeriodChange,
}: Readonly<{ period: Period; onPeriodChange: (period: Period) => void }>) {
  return (
    <CphPageHeading
      eyebrow="Research intelligence / 04 June 2025"
      title="The shape of your knowledge."
      description="Trace the ideas, people, and evidence moving through your research corpus."
      actions={
        <fieldset className="flex border-b border-cph-line-dark">
          <legend className="cph-sr-only">Select time period</legend>
          {PERIODS.map((item) => (
            <CphButton
              key={item}
              aria-pressed={period === item}
              className="min-h-9 px-cph-3 py-cph-2 font-cph-mono text-[0.58rem] text-cph-ink-faint uppercase aria-pressed:relative aria-pressed:text-cph-ink aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-px aria-pressed:after:h-0.5 aria-pressed:after:bg-cph-accent aria-pressed:after:content-['']"
              onPress={() => onPeriodChange(item)}
              variant="text"
            >
              {item}
            </CphButton>
          ))}
        </fieldset>
      }
    />
  );
}

function Signals() {
  return (
    <section aria-label="Key research metrics">
      <div className="mt-cph-10 grid grid-cols-4 gap-px bg-cph-line max-[820px]:grid-cols-2">
        {signals.map((signal) => (
          <CphSignalTile
            key={signal.mark}
            mark={signal.mark}
            value={signal.value}
            delta={signal.delta}
            label={signal.label}
            bare
            {...(signal.urgent === undefined ? {} : { urgent: signal.urgent })}
          />
        ))}
      </div>
    </section>
  );
}

function GraphPanel({ compact }: Readonly<{ compact: boolean }>) {
  return (
    <CphPanel
      eyebrow="Concept topology"
      heading={<h2>Intellectual lineages</h2>}
      actions={
        <CphLegend
          ariaLabel="Graph legend"
          items={[
            { id: "primary", label: "Highlighted cluster", marker: "dot", tone: "primary" },
            { id: "adjacent", label: "Adjacent concept", marker: "dot" },
          ]}
        />
      }
      footer={
        <>
          <span>Displaying 10 of 2,941 concepts</span>
          <CphButton
            variant="text"
            onPress={() =>
              notify.info("Graph explorer", {
                description: "Opened the concept topology explorer for the highlighted cluster.",
                body: CphToastBody,
              })
            }
          >
            <span>Open graph explorer</span>
            <CphIcon name="arrow" size={15} />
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
        {!compact && (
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
        )}
      </div>
    </CphPanel>
  );
}

function TopicsPanel() {
  return (
    <CphPanel
      eyebrow="Corpus composition"
      heading={<h2>Dominant fields</h2>}
      actions={<CphBadge>4 of 18</CphBadge>}
    >
      <CphTopicList ariaLabel="Dominant fields" items={topics} />
    </CphPanel>
  );
}

function EvidencePanel() {
  return (
    <CphPanel
      eyebrow="Recently connected"
      heading={<h2>Evidence ledger</h2>}
      actions={
        <CphButton
          aria-label="Open full evidence ledger"
          className="cph-icon-button"
          onPress={() =>
            notify.info("Evidence ledger", {
              description: "Showing all 18 ledger entries.",
              body: CphToastBody,
            })
          }
          variant="text"
        >
          <CphIcon name="arrow" size={18} />
        </CphButton>
      }
    >
      <CphEvidenceLedger ariaLabel="Evidence ledger" items={evidence} />
    </CphPanel>
  );
}

function InquiryPanel({
  expandedIds,
  onToggleRow,
  view,
  onViewChange,
}: Readonly<{
  expandedIds: readonly string[];
  onToggleRow: (id: string, expanded: boolean) => void;
  view: InquiryView;
  onViewChange: (view: InquiryView) => void;
}>) {
  return (
    <CphPanel
      className="cph-panel--full"
      eyebrow="Active scholarship"
      heading={<h2>Inquiry register</h2>}
      description="A working ledger of research moving from collection to publication."
      actions={
        <div className="flex flex-wrap items-end gap-cph-6">
          <CphLegend
            ariaLabel="Progress legend"
            items={[
              { id: "done", label: "Done", marker: "stop", tone: "done" },
              { id: "progress", label: "In progress", marker: "stop", tone: "progress" },
              { id: "todo", label: "To do", marker: "stop", tone: "todo" },
            ]}
          />
          <fieldset className="flex gap-cph-2 border border-cph-line bg-cph-paper p-cph-1">
            <legend className="cph-sr-only">Choose inquiry layout</legend>
            <CphButton
              aria-label="Cards view"
              aria-pressed={view === "cards"}
              className="min-h-9 px-[0.62rem] py-[0.42rem] text-[0.52rem] text-cph-ink-faint aria-pressed:bg-cph-paper-raised aria-pressed:text-cph-accent-dark aria-pressed:shadow-cph-l1"
              onPress={() => onViewChange("cards")}
              variant="text"
            >
              <CphIcon name="grid" size={16} />
              <span>Cards</span>
            </CphButton>
            <CphButton
              aria-label="Table view"
              aria-pressed={view === "table"}
              className="min-h-9 px-[0.62rem] py-[0.42rem] text-[0.52rem] text-cph-ink-faint aria-pressed:bg-cph-paper-raised aria-pressed:text-cph-accent-dark aria-pressed:shadow-cph-l1"
              onPress={() => onViewChange("table")}
              variant="text"
            >
              <CphIcon name="list" size={16} />
              <span>Table</span>
            </CphButton>
          </fieldset>
        </div>
      }
      footer={
        <>
          <span>Showing 4 of 17 active inquiries</span>
          <CphButton
            variant="text"
            onPress={() =>
              notify.info("Inquiry register", {
                description: "Showing all 17 active inquiries.",
                body: CphToastBody,
              })
            }
          >
            <span>View all inquiries</span>
            <CphIcon name="arrow" size={13} />
          </CphButton>
        </>
      }
    >
      {view === "cards" ? (
        <div className="grid grid-cols-2 gap-cph-4 max-[1100px]:grid-cols-1">
          {rows.map((row, index) => (
            <CphInquiryCard
              key={row.id}
              id={row.id}
              index={index}
              title={row.inquiry}
              owner={row.owner}
              sources={row.sources}
              stageLabel={row.stageLabel}
              {...(row.stages === undefined ? {} : { stages: row.stages })}
              updated={row.updated}
              note={row.note}
              concepts={row.concepts}
              {...(index === 0 ? { className: "col-span-full" } : {})}
              featured={index === 0}
              expanded={expandedIds.includes(row.id)}
              onExpandedChange={(expanded) => onToggleRow(row.id, expanded)}
              onOpenInquiry={() =>
                notify.info("Inquiry opened", { description: row.inquiry, body: CphToastBody })
              }
            />
          ))}
        </div>
      ) : (
        <CphInquiryRegister
          rows={rows}
          expandedIds={expandedIds}
          onExpandedIdsChange={(ids) => {
            for (const row of rows) {
              const wasExpanded = expandedIds.includes(row.id);
              const isExpanded = ids.includes(row.id);
              if (wasExpanded !== isExpanded) {
                onToggleRow(row.id, isExpanded);
              }
            }
          }}
          onOpenInquiry={(row) =>
            notify.info("Inquiry opened", { description: row.inquiry, body: CphToastBody })
          }
        />
      )}
    </CphPanel>
  );
}

function NotificationLab({
  mode,
  onModeChange,
}: Readonly<{
  mode: "auto" | "manual";
  onModeChange: (mode: "auto" | "manual") => void;
}>) {
  return (
    <section
      aria-labelledby="toast-lab-title"
      className="mb-cph-4 grid gap-cph-3 border border-cph-line p-cph-4"
    >
      <div>
        <span className="cph-eyebrow">Toast controls</span>
        <h3 id="toast-lab-title" className="mt-cph-1 text-[1.1rem] font-medium">
          Preview a notification
        </h3>
      </div>
      <fieldset className="flex flex-wrap gap-cph-2">
        <legend className="cph-sr-only">Toast dismissal</legend>
        {(["auto", "manual"] as const).map((item) => (
          <CphButton
            key={item}
            aria-pressed={mode === item}
            className="min-h-9 border border-cph-line px-cph-2 py-[0.3rem] text-[0.56rem] text-cph-ink-soft aria-pressed:bg-cph-paper-deep aria-pressed:text-cph-ink"
            onPress={() => onModeChange(item)}
            variant="text"
          >
            {item === "auto" ? "Auto · 5 sec" : "Manual"}
          </CphButton>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-cph-2">
        {(["info", "success", "warning", "error"] as const).map((tone) => (
          <CphButton
            key={tone}
            className="gap-cph-2 px-cph-2 py-[0.3rem] text-[0.56rem] text-cph-ink-soft"
            onPress={() => {
              const copy = NOTIFICATION_COPY[tone];
              notify[tone](copy.title, {
                description: copy.message,
                duration: mode === "manual" ? "manual" : durationFromMillis(5000),
                body: CphToastBody,
              });
            }}
            variant="text"
          >
            <span
              aria-hidden="true"
              className={`inline-block size-[0.4rem] rounded-full ${NOTIFICATION_DOT_CLASS[tone]}`}
            />
            {tone}
          </CphButton>
        ))}
      </div>
    </section>
  );
}

function DensitySummary() {
  return (
    <section
      aria-label="Dashboard summary"
      className="mt-cph-4 border border-l-2 border-cph-line border-l-cph-accent bg-cph-paper-raised px-cph-4 py-cph-3 text-[0.82rem] leading-relaxed text-cph-ink-soft"
    >
      <strong className="mr-cph-2 font-cph-mono text-[0.68rem] font-medium tracking-[0.08em] text-cph-ink uppercase">
        Summary
      </strong>
      <span>
        2,941 concepts across 4 dominant fields · 17 open inquiries (3 urgent) · 12 new links
        inferred this week.
      </span>
    </section>
  );
}

export function DashboardPage() {
  const { density } = useCphDensity();
  const compact = density !== "comfortable";
  const dense = density === "dense";
  const [period, setPeriod] = useState<Period>("All time");
  const [expandedIds, setExpandedIds] = useState<string[]>(["KPL-041"]);
  const [inquiryView, setInquiryView] = useState<InquiryViewChoice>(readInquiryView);
  const [notificationMode, setNotificationMode] = useState<"auto" | "manual">("auto");
  const activeInquiryView = inquiryView ?? (dense ? "table" : "cards");

  useEffect(() => {
    for (let index = INITIAL_NOTIFICATIONS.length - 1; index >= 0; index -= 1) {
      const notification = INITIAL_NOTIFICATIONS[index];
      if (notification !== undefined) {
        recordNotification(notification);
      }
    }
  }, []);

  const handleToggleRow = (id: string, expanded: boolean) => {
    setExpandedIds((current) => {
      if (expanded) {
        return current.includes(id) ? current : [...current, id];
      }
      return current.filter((item) => item !== id);
    });
  };

  return (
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
        defaultSelectedId: "dashboard",
        onSelect: navigateToNavItem,
      }}
      bottomNav={{ items: navItems, selectedId: "dashboard", onSelect: navigateToNavItem }}
      topBarLeading={
        <CphSearch
          variant="trigger"
          triggerLabel="Search concepts, sources, and people"
          shortcut="⌘ K"
          onSubmit={(value) => {
            const query = value.trim();
            notify.info(query === "" ? "Enter a search query" : `Searching for “${query}”`, {
              description:
                query === ""
                  ? "Search concepts, sources, or people in the research corpus."
                  : "Searching the research corpus.",
              body: CphToastBody,
            });
          }}
        />
      }
      topBarActions={
        <>
          <CphSyncStatus className="max-[820px]:hidden" tone="positive">
            Index synced 4m ago
          </CphSyncStatus>
          <div className="max-[820px]:hidden">
            <DisplayDensityControl />
          </div>
          <DisplayThemeControl />
          <CphNotificationCenter>
            <NotificationLab mode={notificationMode} onModeChange={setNotificationMode} />
          </CphNotificationCenter>
          <CphButton
            className="max-[820px]:hidden"
            variant="secondary"
            onPress={() => navigateToNavItem("forms")}
          >
            <CphIcon name="book" size={16} />
            <span>Form system</span>
          </CphButton>
          <CphButton
            className="max-[820px]:hidden"
            variant="secondary"
            onPress={() => navigateToNavItem("tables")}
          >
            <CphIcon name="list" size={16} />
            <span>Data tables</span>
          </CphButton>
          <CphButton
            className="max-[1100px]:hidden"
            variant="secondary"
            onPress={() => navigateToNavItem("charts")}
          >
            <CphIcon name="timeline" size={16} />
            <span>Charts</span>
          </CphButton>
          <CphButton
            className="max-[820px]:hidden"
            variant="secondary"
            onPress={() => navigateToNavItem("document")}
          >
            <CphIcon name="book" size={16} />
            <span>Document studio</span>
          </CphButton>
          <CphButton variant="primary" onPress={() => navigateToNavItem("forms")}>
            <span className="max-[820px]:sr-only">New inquiry</span>
            <CphIcon name="arrow" size={16} />
          </CphButton>
        </>
      }
    >
      <PageHeading period={period} onPeriodChange={setPeriod} />
      {compact && <DensitySummary />}
      <Signals />
      <div className="cph-dashboard-grid">
        {!dense && <GraphPanel compact={compact} />}
        {!compact && (
          <CphInsightPanel
            title="An emerging connection"
            actionLabel="Examine 24 connections"
            brief="16 citations share vocabulary around order, utility, and observable cause."
            connection={{ from: "Epistemology", to: "Political economy" }}
          >
            <p>
              References to <em>natural order</em> increasingly bridge your work on Enlightenment
              epistemology and early political economy.
            </p>
          </CphInsightPanel>
        )}
        {!dense && <TopicsPanel />}
        {!dense && <EvidencePanel />}
        <InquiryPanel
          expandedIds={expandedIds}
          onToggleRow={handleToggleRow}
          view={activeInquiryView}
          onViewChange={(view) => setInquiryView(view)}
        />
      </div>
    </CphAppShell>
  );
}
