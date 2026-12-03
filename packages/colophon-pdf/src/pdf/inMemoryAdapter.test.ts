import { describe, expect, it } from "vitest";

import type { CphPdfAnnotation } from "./annotationsContext";
import { InMemoryAdapter } from "./inMemoryAdapter";

const annotation: CphPdfAnnotation = {
  id: "annot-1",
  kind: "highlight",
  page: 0,
  rect: { x: 0, y: 0, width: 10, height: 5 },
  text: null,
  color: "#f4ded1",
};

describe("InMemoryAdapter", () => {
  it("round-trips annotations through save and load", async () => {
    const adapter = new InMemoryAdapter();

    await adapter.save("doc-1", [annotation]);

    await expect(adapter.load("doc-1")).resolves.toEqual([annotation]);
  });

  it("returns an empty list for an unknown document", async () => {
    const adapter = new InMemoryAdapter();

    await expect(adapter.load("doc-unknown")).resolves.toEqual([]);
  });
});
