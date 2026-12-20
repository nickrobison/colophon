import { describe, expect, it } from "vitest";

import { composeClassName } from "./composeClassName";

const fn = () => "extra";

describe("composeClassName", () => {
  it("returns the base class when incoming is undefined", () => {
    expect(composeClassName("cph-test", undefined)).toBe("cph-test");
  });

  it("returns the base class when incoming is an empty string", () => {
    expect(composeClassName("cph-test", "")).toBe("cph-test");
  });

  it("concatenates base and string incoming", () => {
    expect(composeClassName("cph-test", "extra")).toBe("cph-test extra");
  });

  it("returns a function when incoming is a render-props callback", () => {
    const result = composeClassName("cph-test", fn);
    expect(typeof result).toBe("function");
  });

  it("prepends the base class when invoking the returned function", () => {
    const result = composeClassName("cph-test", fn);
    const invoked = (result as (values: { defaultClassName: string | undefined }) => string)({
      defaultClassName: undefined,
    });
    expect(invoked).toBe("cph-test extra");
  });
});
