import type {
  CphEvidenceLedgerItem,
  CphGraphNode,
  CphNavItem,
  CphInquiryRow,
  CphTopicListItem,
} from "@nickrobison/colophon";

/**
 * The one navigation model for the demo: one entry per demo route. The ids
 * double as the hash route ids, so the same array can be passed to every
 * nav surface (masthead, sidebar, bottom nav).
 */
export const navItems: CphNavItem[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "forms", label: "Forms" },
  { id: "tables", label: "Tables" },
  { id: "charts", label: "Charts" },
  { id: "document", label: "Document studio" },
];

/**
 * Shared nav selection handler: navigates via the hash route. The
 * "dashboard" id maps to the empty hash (back to the dashboard route).
 */
export function navigateToNavItem(id: string): void {
  window.location.hash = id === "dashboard" ? "" : id;
}

export const signals = [
  { mark: "Ⅰ", value: "12,483", delta: "+8.4%", label: "Sources indexed" },
  { mark: "Ⅱ", value: "2,941", delta: "+124", label: "Active concepts" },
  { mark: "Ⅲ", value: "38,205", delta: "+12.1%", label: "Relationships" },
  { mark: "Ⅳ", value: "17", delta: "3 urgent", label: "Open inquiries", urgent: true },
];

export const topics: CphTopicListItem[] = [
  { id: "method", name: "Scientific method", value: 92, count: "842 sources" },
  { id: "philosophy", name: "Natural philosophy", value: 75, count: "615 sources" },
  { id: "epistemology", name: "Epistemology", value: 64, count: "491 sources" },
  { id: "economy", name: "Political economy", value: 48, count: "328 sources" },
];

export const evidence: CphEvidenceLedgerItem[] = [
  {
    id: "principia",
    year: "1687",
    title: "Principia Mathematica",
    meta: "Isaac Newton · Primary text",
    tag: "FOUNDATIONAL",
    tagTone: "orange",
  },
  {
    id: "encyclopedie",
    year: "1751",
    title: "Encyclopédie, Vol. I",
    meta: "Diderot & d'Alembert · Reference",
    tag: "CROSS-LINKED",
  },
  {
    id: "critique",
    year: "1781",
    title: "Critique of Pure Reason",
    meta: "Immanuel Kant · Primary text",
    tag: "REVIEWED",
  },
];

export const rows: CphInquiryRow[] = [
  {
    id: "KPL-041",
    inquiry: "The observable roots of civic order",
    owner: "Ada Mercer",
    sources: 128,
    stageLabel: "Synthesis",
    stages: ["done", "done", "done", "progress", "todo"],
    updated: "12 min ago",
    note: "The corpus now supports a direct comparison between Baconian observation and emerging theories of public utility.",
    concepts: ["Empiricism", "Civic order", "Public utility"],
  },
  {
    id: "KPL-038",
    inquiry: "Rousseau's natural citizen",
    owner: "Jon Bell",
    sources: 84,
    stageLabel: "Analysis",
    stages: ["done", "done", "progress", "todo", "todo"],
    updated: "Yesterday",
    note: "Seven annotations remain contested, primarily around translations of volonté générale in the 1762 editions.",
    concepts: ["Rousseau", "Sovereignty", "Translation"],
  },
  {
    id: "KPL-029",
    inquiry: "Skepticism after Hume",
    owner: "Mira Chen",
    sources: 211,
    stageLabel: "Complete",
    stages: ["done", "done", "done", "done", "done"],
    updated: "03 Jun",
    note: "Peer review is complete. The inquiry is ready to join the published chronology of modern epistemology.",
    concepts: ["Hume", "Skepticism", "Causality"],
  },
  {
    id: "KPL-017",
    inquiry: "Circulation of the Encyclopédie",
    owner: "Luis Ortega",
    sources: 56,
    stageLabel: "Collection",
    stages: ["done", "progress", "todo", "todo", "todo"],
    updated: "29 May",
    note: "Archive requests are open in Paris and Geneva; provenance records will be reconciled during the next pass.",
    concepts: ["Print culture", "Diderot", "Provenance"],
  },
];

export const graphNodes: CphGraphNode[] = [
  { id: "empiricism", cx: 101, cy: 82, r: 7, label: "EMPIRICISM", lx: 115, ly: 82, ta: "start" },
  { id: "hume", cx: 165, cy: 264, r: 5, label: "HUME", lx: 178, ly: 264, ta: "start" },
  { id: "bacon", cx: 246, cy: 142, r: 11, label: "BACON", lx: 246, ly: 122, ta: "middle" },
  { id: "skepticism", cx: 330, cy: 249, r: 7, label: "SKEPTICISM", lx: 318, ly: 249, ta: "end" },
  { id: "rationalism", cx: 359, cy: 72, r: 6, label: "RATIONALISM", lx: 373, ly: 72, ta: "start" },
  { id: "rousseau", cx: 432, cy: 273, r: 6, label: "ROUSSEAU", lx: 432, ly: 258, ta: "middle" },
  {
    id: "enlightenment",
    cx: 489,
    cy: 135,
    r: 13,
    label: "ENLIGHTENMENT",
    lx: 489,
    ly: 113,
    ta: "middle",
    primary: true,
  },
  {
    id: "social",
    cx: 579,
    cy: 257,
    r: 8,
    label: "SOCIAL CONTRACT",
    lx: 579,
    ly: 240,
    ta: "middle",
  },
  { id: "deism", cx: 650, cy: 73, r: 5, label: "DEISM", lx: 638, ly: 73, ta: "end" },
  { id: "kant", cx: 688, cy: 191, r: 7, label: "KANT", lx: 674, ly: 191, ta: "end" },
];

export const graphEdges = [
  "M101 82 246 142 359 72 489 135 650 73",
  "M246 142 330 249 489 135 579 257",
  "M101 82 165 264 330 249 579 257 688 191",
  "M359 72 432 273M489 135 688 191M330 249 432 273",
];
