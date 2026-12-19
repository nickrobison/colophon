import {
  type CphDensity,
  type CphTheme,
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
  notify,
  recordNotification,
  type CphNotificationTone,
} from "@nickrobison/colophon-notifications";
import { useEffect, useState } from "react";

import { evidence, graphEdges, graphNodes, navItems, rows, signals, topics } from "./data";
import { DocumentPage } from "./pages/DocumentPage";
import { FormsPage } from "./pages/FormsPage";
import { TablesPage } from "./pages/TablesPage";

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
        <div className="cph-period" role="group" aria-label="Select time period">
          {PERIODS.map((item) => (
            <CphButton
              key={item}
              aria-pressed={period === item}
              className={`cph-period__btn${period === item ? " cph-period__btn--active" : ""}`}
              onPress={() => onPeriodChange(item)}
              variant="text"
            >
              {item}
            </CphButton>
          ))}
        </div>
      }
    />
  );
}

function Signals() {
  return (
    <section aria-label="Key research metrics">
      <div className="cph-signal-grid">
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
      className="cph-graph-panel"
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
          <CphButton variant="text" onPress={() => {}}>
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
        <div className="cph-graph-annotation" aria-label="12 new connections inferred this week">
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
          onPress={() => {}}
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
        <div className="cph-inquiry-toolbar">
          <CphLegend
            ariaLabel="Progress legend"
            items={[
              { id: "done", label: "Done", marker: "stop", tone: "done" },
              { id: "progress", label: "In progress", marker: "stop", tone: "progress" },
              { id: "todo", label: "To do", marker: "stop", tone: "todo" },
            ]}
          />
          <div aria-label="Choose inquiry layout" className="cph-view-switcher" role="group">
            <CphButton
              aria-label="Card view"
              aria-pressed={view === "cards"}
              className={`cph-view-switcher__btn${
                view === "cards" ? " cph-view-switcher__btn--active" : ""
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
              className={`cph-view-switcher__btn${
                view === "table" ? " cph-view-switcher__btn--active" : ""
              }`}
              onPress={() => onViewChange("table")}
              variant="text"
            >
              <CphIcon name="list" size={16} />
              <span>Table</span>
            </CphButton>
          </div>
        </div>
      }
      footer={
        <>
          <span>Showing 4 of 17 active inquiries</span>
          <CphButton variant="text" onPress={() => {}}>
            <span>View all inquiries</span>
            <CphIcon name="arrow" size={13} />
          </CphButton>
        </>
      }
    >
      {view === "cards" ? (
        <div className="cph-inquiry-grid">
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
              onOpenInquiry={() => {}}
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
          onOpenInquiry={() => {}}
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
    <section aria-labelledby="toast-lab-title" className="cph-notification-lab">
      <div>
        <span className="cph-eyebrow">Toast controls</span>
        <h3 id="toast-lab-title">Preview a notification</h3>
      </div>
      <div aria-label="Toast dismissal" className="cph-notification-mode" role="group">
        {(["auto", "manual"] as const).map((item) => (
          <CphButton
            key={item}
            aria-pressed={mode === item}
            className={`cph-notification-mode__btn${
              mode === item ? " cph-notification-mode__btn--active" : ""
            }`}
            onPress={() => onModeChange(item)}
            variant="text"
          >
            {item === "auto" ? "Auto · 5 sec" : "Manual"}
          </CphButton>
        ))}
      </div>
      <div className="cph-notification-variants">
        {(["info", "success", "warning", "error"] as const).map((tone) => (
          <CphButton
            key={tone}
            className={`cph-notification-variant cph-notification-variant--${tone}`}
            onPress={() => {
              const copy = NOTIFICATION_COPY[tone];
              notify[tone](copy.title, {
                description: copy.message,
                duration: mode === "manual" ? "manual" : 5000,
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

function Dashboard() {
  const initial = readParams();
  const [period, setPeriod] = useState<Period>("All time");
  const [expandedIds, setExpandedIds] = useState<string[]>(["KPL-041"]);
  const [inquiryView, setInquiryView] = useState<"cards" | "table">(initial.view);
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
    setExpandedIds((current) =>
      expanded
        ? current.includes(id)
          ? current
          : [...current, id]
        : current.filter((item) => item !== id),
    );
  };

  return (
    <CphProvider defaultTheme={initial.theme} defaultDensity={initial.density}>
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
            onSubmit={() => {}}
          />
        }
        topBarActions={
          <>
            <CphSyncStatus tone="positive">Index synced 4m ago</CphSyncStatus>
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
            <CphButton variant="primary">
              <span className="cph-btn__full">New inquiry</span>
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

type Route = "dashboard" | "forms" | "tables" | "document";

/**
 * Resolves the route for a hash. Known routes win; an empty hash returns to the
 * dashboard; any other hash (an in-page anchor such as `#field-anatomy`) keeps
 * the current route so table-of-contents links stay on their page.
 */
function readRoute(current: Route): Route {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "" || hash === "dashboard") {
    return "dashboard";
  }
  if (hash === "forms" || hash === "tables" || hash === "document") {
    return hash;
  }
  return current;
}

export function App() {
  const [route, setRoute] = useState<Route>(() => readRoute("dashboard"));

  useEffect(() => {
    const handleHashChange = () => {
      setRoute((current) => readRoute(current));
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  if (route === "forms") {
    return <FormsPage />;
  }
  if (route === "tables") {
    return <TablesPage />;
  }
  if (route === "document") {
    return <DocumentPage />;
  }
  return <Dashboard />;
}
