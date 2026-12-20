import {
  CphAppShell,
  CphBadge,
  CphButton,
  CphCard,
  CphDensityToggle,
  CphEvidenceLedger,
  CphIcon,
  CphInsightPanel,
  CphKnowledgeGraph,
  CphLegend,
  CphPageHeading,
  CphPanel,
  CphProvider,
  CphSearch,
  CphSignalTile,
  CphSyncStatus,
  CphTable,
  CphThemeToggle,
  CphTopicList,
} from "@nickrobison/colophon";
import {
  CphNotificationCenter,
  CphToaster,
  CphToastBody,
  notify,
  recordNotification,
  type CphNotificationTone,
} from "@nickrobison/colophon-notifications";
import { useEffect, useState } from "react";

import { readAppearance } from "../appearance";
import { evidence, graphEdges, graphNodes, navItems, rows, signals, topics } from "../data";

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

function readInquiryView(): "cards" | "table" {
  return new URLSearchParams(window.location.search).get("view") === "table" ? "table" : "cards";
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
        <fieldset className="demo-period">
          <legend className="cph-sr-only">Select time period</legend>
          {PERIODS.map((item) => (
            <CphButton
              key={item}
              aria-pressed={period === item}
              className={`demo-period__btn${period === item ? " demo-period__btn--active" : ""}`}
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
      <div className="demo-signal-grid">
        {signals.map((signal) => (
          <CphSignalTile
            key={signal.mark}
            mark={signal.mark}
            value={signal.value}
            delta={signal.delta}
            label={signal.label}
            {...(signal.urgent === undefined ? {} : { urgent: signal.urgent })}
          />
        ))}
      </div>
    </section>
  );
}

function GraphPanel() {
  return (
    <CphPanel
      className="demo-graph-panel"
      heading={
        <div>
          <span className="cph-eyebrow">Concept topology</span>
          <h2>Intellectual lineages</h2>
        </div>
      }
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
      <div className="cph-graph-wrap">
        <CphKnowledgeGraph
          nodes={graphNodes}
          edges={graphEdges}
          label="Knowledge graph: intellectual lineages connecting Empiricism, Bacon, Rationalism, Enlightenment, Hume, Skepticism, Rousseau, Social Contract, Deism, and Kant"
        />
        <div className="demo-graph-annotation">
          <CphIcon name="spark" size={15} />
          <span>
            <strong>12 new links</strong> inferred this week
          </span>
        </div>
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
      actions={<CphBadge>4 of 18</CphBadge>}
    >
      <CphTopicList ariaLabel="Dominant fields" items={topics} />
    </CphPanel>
  );
}

function EvidencePanel() {
  return (
    <CphPanel
      heading={
        <div>
          <span className="cph-eyebrow">Recently connected</span>
          <h2>Evidence ledger</h2>
        </div>
      }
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
  view: "cards" | "table";
  onViewChange: (view: "cards" | "table") => void;
}>) {
  return (
    <CphPanel
      className="cph-panel--full"
      heading={
        <div>
          <span className="cph-eyebrow">Active scholarship</span>
          <h2>Inquiry register</h2>
        </div>
      }
      description="A working ledger of research moving from collection to publication."
      actions={
        <div className="demo-inquiry-toolbar">
          <CphLegend
            ariaLabel="Progress legend"
            items={[
              { id: "done", label: "Done", marker: "stop", tone: "done" },
              { id: "progress", label: "In progress", marker: "stop", tone: "progress" },
              { id: "todo", label: "To do", marker: "stop", tone: "todo" },
            ]}
          />
          <fieldset className="demo-view-switcher">
            <legend className="cph-sr-only">Choose inquiry layout</legend>
            <CphButton
              aria-label="Cards view"
              aria-pressed={view === "cards"}
              className={`demo-view-switcher__btn${
                view === "cards" ? " demo-view-switcher__btn--active" : ""
              }`}
              onPress={() => onViewChange("cards")}
              variant="text"
            >
              <CphIcon name="grid" size={16} />
              <span>Cards</span>
            </CphButton>
            <CphButton
              aria-label="Table view"
              aria-pressed={view === "table"}
              className={`demo-view-switcher__btn${
                view === "table" ? " demo-view-switcher__btn--active" : ""
              }`}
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
        <div className="demo-inquiry-grid">
          {rows.map((row, index) => (
            <CphCard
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
        <CphTable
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
    <section aria-labelledby="toast-lab-title" className="demo-notification-lab">
      <div>
        <span className="cph-eyebrow">Toast controls</span>
        <h3 id="toast-lab-title">Preview a notification</h3>
      </div>
      <fieldset className="demo-notification-mode">
        <legend className="cph-sr-only">Toast dismissal</legend>
        {(["auto", "manual"] as const).map((item) => (
          <CphButton
            key={item}
            aria-pressed={mode === item}
            className={`demo-notification-mode__btn${
              mode === item ? " demo-notification-mode__btn--active" : ""
            }`}
            onPress={() => onModeChange(item)}
            variant="text"
          >
            {item === "auto" ? "Auto · 5 sec" : "Manual"}
          </CphButton>
        ))}
      </fieldset>
      <div className="demo-notification-variants">
        {(["info", "success", "warning", "error"] as const).map((tone) => (
          <CphButton
            key={tone}
            className={`demo-notification-variant demo-notification-variant--${tone}`}
            onPress={() => {
              const copy = NOTIFICATION_COPY[tone];
              notify[tone](copy.title, {
                description: copy.message,
                duration: mode === "manual" ? "manual" : 5000,
                body: CphToastBody,
              });
            }}
            variant="text"
          >
            <span aria-hidden="true" />
            {tone}
          </CphButton>
        ))}
      </div>
    </section>
  );
}

export function DashboardPage() {
  const appearance = readAppearance();
  const [period, setPeriod] = useState<Period>("All time");
  const [expandedIds, setExpandedIds] = useState<string[]>(["KPL-041"]);
  const [inquiryView, setInquiryView] = useState<"cards" | "table">(readInquiryView);
  const [notificationMode, setNotificationMode] = useState<"auto" | "manual">("auto");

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
    <CphProvider defaultTheme={appearance.theme} defaultDensity={appearance.density}>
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
            <CphSyncStatus className="demo-dashboard-sync" tone="positive">
              Index synced 4m ago
            </CphSyncStatus>
            <CphDensityToggle />
            <CphThemeToggle />
            <CphNotificationCenter>
              <NotificationLab mode={notificationMode} onModeChange={setNotificationMode} />
            </CphNotificationCenter>
            <CphToaster />
            <CphButton
              variant="secondary"
              onPress={() => {
                window.location.hash = "forms";
              }}
            >
              <CphIcon name="book" size={16} />
              <span>Form system</span>
            </CphButton>
            <CphButton
              variant="secondary"
              onPress={() => {
                window.location.hash = "tables";
              }}
            >
              <CphIcon name="list" size={16} />
              <span>Data tables</span>
            </CphButton>
            <CphButton
              variant="secondary"
              onPress={() => {
                window.location.hash = "document";
              }}
            >
              <CphIcon name="book" size={16} />
              <span>Document studio</span>
            </CphButton>
            <CphButton
              variant="primary"
              onPress={() => {
                window.location.hash = "forms";
              }}
            >
              <span className="demo-btn__full">New inquiry</span>
              <CphIcon name="arrow" size={16} />
            </CphButton>
          </>
        }
      >
        <PageHeading period={period} onPeriodChange={setPeriod} />
        <Signals />
        <div className="cph-dashboard-grid">
          <GraphPanel />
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
          <TopicsPanel />
          <EvidencePanel />
          <InquiryPanel
            expandedIds={expandedIds}
            onToggleRow={handleToggleRow}
            view={inquiryView}
            onViewChange={setInquiryView}
          />
        </div>
      </CphAppShell>
    </CphProvider>
  );
}
