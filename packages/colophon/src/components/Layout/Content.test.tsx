import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphContent } from "./Content";

describe("CphContent", () => {
  it("defaults to the default max-width modifier", () => {
    render(
      <CphContent>
        <p>Body</p>
      </CphContent>,
    );
    expect(document.querySelector(".cph-content")).toHaveClass("cph-content--default");
  });

  it("supports the full max-width modifier", () => {
    render(
      <CphContent maxWidth="full">
        <p>Body</p>
      </CphContent>,
    );
    expect(document.querySelector(".cph-content")).toHaveClass("cph-content--full");
  });
});
