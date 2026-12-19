import type { Meta, StoryObj } from "@storybook/react";

import { CphSearch } from "../src/components/Search/CphSearch";
import { CphSearchResults, type CphSearchResult } from "../src/components/Search/CphSearchResults";

const hit: CphSearchResult = {
  id: "hit-0",
  label: "Page 2",
  excerpt: { before: "Please pay this ", match: "invoice", after: " within 30 days." },
};

const meta: Meta<typeof CphSearch> = { title: "Colophon/Search", component: CphSearch };
export default meta;
type S = StoryObj<typeof CphSearch>;
export const Default: S = {};
export const CustomPlaceholder: S = { args: { placeholder: "Search sources, concepts…" } };
export const Trigger: S = {
  args: {
    variant: "trigger",
    triggerLabel: "Search concepts, sources, and people",
    shortcut: "⌘ K",
  },
};
export const WithResults: S = {
  args: {
    query: "invoice",
    status: "complete",
    results: [hit],
    showMatchNavigation: true,
    activeResultIndex: 0,
    onResultSelect: () => {},
    onNextResult: () => {},
    onPreviousResult: () => {},
  },
};
export const Searching: S = { args: { query: "invoice", status: "searching", results: [hit] } };
export const NoResults: S = { args: { query: "zzz", status: "complete", results: [] } };
export const ErrorState: S = {
  args: { query: "invoice", status: "error", errorMessage: "Search failed." },
};
export const ExternalResults: S = {
  args: { query: "invoice", status: "complete", resultsPlacement: "external", results: [hit] },
};
export const CphSearchResultsStory: StoryObj<typeof CphSearchResults> = {
  render: () => <CphSearchResults query="invoice" status="complete" results={[hit]} />,
  args: { query: "invoice", status: "complete", results: [hit] },
};
