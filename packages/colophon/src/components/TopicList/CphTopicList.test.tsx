import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphTopicList } from "./CphTopicList";

describe("CphTopicList", () => {
  it("renders ranked topics with counts, meters and percentages", () => {
    const { container } = render(
      <CphTopicList
        ariaLabel="Dominant fields"
        items={[
          { id: "method", name: "Scientific method", count: "842 sources", value: 92 },
          { id: "philosophy", name: "Natural philosophy", count: "615 sources", value: 75 },
        ]}
      />,
    );

    expect(screen.getByRole("list", { name: "Dominant fields" })).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("01")).toHaveClass("cph-topic-list__rank");
    expect(screen.getByText("Scientific method")).toBeVisible();
    expect(screen.getByText("842 sources")).toBeVisible();
    expect(screen.getByText("92%")).toBeVisible();
    expect(container.querySelector(".cph-topic-list__fill")).toHaveStyle({ width: "92%" });
  });

  it("omits rank and count in dense density", () => {
    render(
      <CphProvider defaultDensity="dense">
        <CphTopicList
          items={[{ id: "method", name: "Scientific method", count: "842 sources", value: 92 }]}
        />
      </CphProvider>,
    );
    expect(screen.queryByText("01")).toBeNull();
    expect(screen.queryByText("842 sources")).toBeNull();
    expect(screen.getByText("Scientific method")).toBeVisible();
    expect(screen.getByText("92%")).toBeVisible();
  });

  it("scales every bar against the shared list max and clamps out-of-range values", () => {
    render(
      <CphTopicList
        max={50}
        items={[
          { id: "half", name: "Half", value: 25 },
          { id: "over", name: "Over", value: 200 },
        ]}
      />,
    );
    expect(screen.getByText("50%")).toBeVisible();
    expect(screen.getByText("100%")).toBeVisible();
  });

  it("renders zero-width bars when max is not positive", () => {
    const { container } = render(
      <CphTopicList max={0} items={[{ id: "zero", name: "Zero", value: 10 }]} />,
    );
    expect(screen.getByText("0%")).toBeVisible();
    expect(container.querySelector(".cph-topic-list__fill")).toHaveStyle({ width: "0%" });
  });

  it("merges a custom className", () => {
    const { container } = render(<CphTopicList items={[]} className="mt-4" />);
    expect(container.firstElementChild?.classList.contains("cph-topic-list")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
