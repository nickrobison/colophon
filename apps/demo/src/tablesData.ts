/** Data for the Figma-parity Tables demo page. */

export type SourceStatus = "Indexed" | "In review" | "Needs attention" | "Archived";

export interface Source {
  id: string;
  title: string;
  author: string;
  type: string;
  collection: string;
  status: SourceStatus;
  links: number;
  citations: number;
  confidence: number;
  updated: string;
  note: string;
}

const titles: [string, string][] = [
  ["The Structure of Scientific Revolutions", "Thomas S. Kuhn"],
  ["On the Origin of Species", "Charles Darwin"],
  ["A Treatise of Human Nature", "David Hume"],
  ["The Logic of Scientific Discovery", "Karl Popper"],
  ["Dialogue Concerning the Two Chief World Systems", "Galileo Galilei"],
  ["Critique of Pure Reason", "Immanuel Kant"],
  ["The Advancement of Learning", "Francis Bacon"],
  ["Science and Hypothesis", "Henri Poincaré"],
  ["The Principles of Psychology", "William James"],
  ["A System of Logic", "John Stuart Mill"],
  ["The Order of Things", "Michel Foucault"],
  ["Against Method", "Paul Feyerabend"],
  ["The Interpretation of Dreams", "Sigmund Freud"],
  ["Meditations on First Philosophy", "René Descartes"],
  ["The Phenomenology of Spirit", "G. W. F. Hegel"],
  ["The Human Condition", "Hannah Arendt"],
  ["A New System of Nature", "G. W. Leibniz"],
  ["The Social Construction of Reality", "Peter L. Berger"],
  ["The Republic", "Plato"],
  ["Nicomachean Ethics", "Aristotle"],
  ["The Wealth of Nations", "Adam Smith"],
  ["The Second Sex", "Simone de Beauvoir"],
  ["Tractatus Logico-Philosophicus", "Ludwig Wittgenstein"],
  ["The Concept of Mind", "Gilbert Ryle"],
  ["Silent Spring", "Rachel Carson"],
  ["The Study of Sociology", "Herbert Spencer"],
  ["The Scientific Image", "Bas van Fraassen"],
  ["Personal Knowledge", "Michael Polanyi"],
  ["The Open Society and Its Enemies", "Karl Popper"],
  ["Ways of Seeing", "John Berger"],
  ["The Logic of Collective Action", "Mancur Olson"],
  ["Thinking and Speech", "Lev Vygotsky"],
];

export const collections = [
  "Philosophy of science",
  "Natural philosophy",
  "Epistemology",
  "History of ideas",
  "Cognitive science",
  "Social theory",
];

const statusCycle: SourceStatus[] = [
  "Indexed",
  "In review",
  "Indexed",
  "Needs attention",
  "Indexed",
  "Archived",
];

const typeCycle = ["Book", "Article", "Manuscript", "Book"];
const editionSuffixes = ["", "Research notes", "Correspondence", "Critical edition"];

export const sources: Source[] = Array.from({ length: 128 }, (_, index) => {
  const [baseTitle, author] = titles[index % titles.length] ?? ["Untitled", "Unknown"];
  const edition = Math.floor(index / titles.length);
  const suffix = editionSuffixes[edition] ?? "";
  return {
    id: `SRC-${String(index + 1).padStart(3, "0")}`,
    title: suffix ? `${baseTitle} · ${suffix}` : baseTitle,
    author,
    type: typeCycle[edition] ?? "Book",
    collection: collections[index % collections.length] ?? collections[0] ?? "",
    status: statusCycle[index % statusCycle.length] ?? "Indexed",
    links: 12 + ((index * 17) % 184),
    citations: 4 + ((index * 31) % 320),
    confidence: 72 + ((index * 7 + 22) % 28),
    updated: `2025-06-${String(4 - (index % 4)).padStart(2, "0")}`,
    note: "An anchor text in the research corpus. Connections trace shared concepts, competing claims, and the evidence behind them. Review the source in context before drawing conclusions from its graph relationships.",
  };
});
