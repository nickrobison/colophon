import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphTopicList } from "./CphTopicList";

describe("CphTopicList", () => {
  it("renders ranked topics with counts, meters and accessible percentages", () => {
    const { container } = render(
      <CphTopicList
        ariaLabel="Dominant fields"
        items={[
          { name: "Scientific method", count: "842 sources", value: 92 },
          { name: "Natural philosophy", count: "615 sources", value: 75 },
        ]}
      />,
    );

    expect(screen.getByRole("list", { name: "Dominant fields" })).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("01")).toHaveClass("cph-topic-list__rank");
    expect(screen.getByText("Scientific method")).toBeVisible();
    expect(screen.getByText("842 sources")).toBeVisible();
    expect(screen.getByLabelText("92 percent")).toHaveTextContent("92%");
    expect(container.querySelector(".cph-topic-list__fill")).toHaveStyle({ width: "92%" });
  });

  it("scales values against a custom max and clamps out-of-range values", () => {
    render(
      <CphTopicList
        items={[
          { name: "Half", value: 25, max: 50 },
          { name: "Over", value: 200, max: 50 },
          { name: "Invalid max", value: 10, max: 0 },
        ]}
      />,
    );
    expect(screen.getByLabelText("50 percent")).toBeVisible();
    expect(screen.getByLabelText("100 percent")).toBeVisible();
    expect(screen.getByLabelText("0 percent")).toBeVisible();
  });

  it("merges a custom className", () => {
    const { container } = render(<CphTopicList items={[]} className="mt-4" />);
    expect(container.firstElementChild?.classList.contains("cph-topic-list")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
