import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphPdfWorkspace } from "./CphPdfWorkspace";

describe("CphPdfWorkspace", () => {
  it("renders masthead, toolbar, rail panels, stage and comments slots", () => {
    render(
      <CphPdfWorkspace
        masthead={<span>Masthead</span>}
        toolbar={<span>Toolbar</span>}
        thumbnails={<span>Thumbnails</span>}
        outline={<span>Outline</span>}
        comments={<span>Comments</span>}
      >
        <span>Stage</span>
      </CphPdfWorkspace>,
    );

    expect(screen.getByText("Masthead")).toBeVisible();
    expect(screen.getByText("Toolbar")).toBeVisible();
    expect(screen.getByText("Thumbnails")).toBeVisible();
    expect(screen.getByText("Outline")).toBeVisible();
    expect(screen.getByText("Stage")).toBeVisible();
    expect(screen.getByText("Comments")).toBeVisible();
  });

  it("omits optional areas when their slots are not supplied", () => {
    const { container } = render(
      <CphPdfWorkspace>
        <span>Stage only</span>
      </CphPdfWorkspace>,
    );
    expect(container.querySelector(".cph-pdf-workspace__masthead")).toBeNull();
    expect(container.querySelector(".cph-pdf-workspace__toolbar")).toBeNull();
    expect(container.querySelector(".cph-pdf-workspace__rail")).toBeNull();
    expect(container.querySelector(".cph-pdf-workspace__comments")).toBeNull();
    expect(screen.getByText("Stage only")).toBeVisible();
  });

  it("merges a custom className", () => {
    const { container } = render(
      <CphPdfWorkspace className="mt-4">
        <span>Stage</span>
      </CphPdfWorkspace>,
    );
    expect(container.firstElementChild?.classList.contains("cph-pdf-workspace")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
