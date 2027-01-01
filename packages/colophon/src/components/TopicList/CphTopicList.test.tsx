import { render, screen, within } from "@testing-library/react";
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
          ariaLabel="Topics"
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
        ariaLabel="Topics"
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
      <CphTopicList ariaLabel="Topics" max={0} items={[{ id: "zero", name: "Zero", value: 10 }]} />,
    );
    expect(screen.getByText("0%")).toBeVisible();
    expect(container.querySelector(".cph-topic-list__fill")).toHaveStyle({ width: "0%" });
  });

  it("merges a custom className", () => {
    render(<CphTopicList items={[]} className="mt-4" />);
    const list = screen.getByRole("list");
    expect(list.classList.contains("cph-topic-list")).toBe(true);
    expect(list.classList.contains("mt-4")).toBe(true);
    expect(list.getAttribute("aria-label")).toBeNull();
  });

  it("keeps semantic list items with rich names and no grid keyboard behavior", () => {
    render(
      <CphTopicList
        ariaLabel="Topics"
        items={[
          { id: "rich", name: <span>Rich name</span>, count: "12 sources", value: 50 },
          { id: "plain", name: "Plain name", value: 25 },
        ]}
      />,
    );
    const list = screen.getByRole("list", { name: "Topics" });
    expect(list.tagName).toBe("OL");
    expect(list).not.toHaveAttribute("tabindex");
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).not.toHaveAttribute("tabindex");
    expect(rows[0]).not.toHaveAttribute("aria-label");
    expect(rows[0]).toHaveTextContent("Rich name");
    expect(rows[0]).toHaveTextContent("12 sources");
    expect(rows[0]).toHaveTextContent("50%");
  });

  it("updates meters when max changes over a stable items array", () => {
    const items = [{ id: "half", name: "Half", value: 25 }];
    const { container, rerender } = render(
      <CphTopicList ariaLabel="Topics" max={100} items={items} />,
    );
    expect(screen.getByText("25%")).toBeVisible();

    rerender(<CphTopicList ariaLabel="Topics" max={50} items={items} />);
    expect(screen.getByText("50%")).toBeVisible();
    expect(container.querySelector(".cph-topic-list__fill")).toHaveStyle({ width: "50%" });
  });

  it("updates rows when density changes over a stable items array", () => {
    const items = [{ id: "method", name: "Scientific method", count: "842 sources", value: 92 }];
    const { rerender } = render(
      <CphProvider defaultDensity="comfortable">
        <CphTopicList ariaLabel="Topics" items={items} />
      </CphProvider>,
    );
    expect(screen.getByText("01")).toBeVisible();

    rerender(
      <CphProvider defaultDensity="dense">
        <CphTopicList ariaLabel="Topics" items={items} />
      </CphProvider>,
    );
    expect(screen.queryByText("01")).toBeNull();
    expect(screen.queryByText("842 sources")).toBeNull();
  });

  it("recomputes decorative ranks when items reorder", () => {
    const alpha = { id: "alpha", name: "Alpha", value: 10 };
    const beta = { id: "beta", name: "Beta", value: 20 };
    const { rerender } = render(<CphTopicList ariaLabel="Topics" items={[alpha, beta]} />);
    expect(within(screen.getAllByRole("listitem")[0]!).getByText("01")).toBeVisible();

    rerender(<CphTopicList ariaLabel="Topics" items={[beta, alpha]} />);
    const rows = screen.getAllByRole("listitem");
    expect(within(rows[0]!).getByText("Beta")).toBeVisible();
    expect(within(rows[0]!).getByText("01")).toBeVisible();
    expect(within(rows[1]!).getByText("Alpha")).toBeVisible();
    expect(within(rows[1]!).getByText("02")).toBeVisible();
  });
});
