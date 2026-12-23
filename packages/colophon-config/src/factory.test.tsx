import { render } from "@testing-library/react";
import { createRef, type ComponentProps, type Ref } from "react";
import { describe, expect, it } from "vitest";

import { createConfiguredComponent } from "./factory";

interface DemoProps {
  title: string;
  count?: number;
}

function Demo({ title, count }: Readonly<DemoProps>) {
  return (
    <div>
      {title}
      {count === undefined ? "" : ` x${count}`}
    </div>
  );
}

Demo.displayName = "Demo";

const Configured = createConfiguredComponent(Demo, { count: 1 });

describe("createConfiguredComponent", () => {
  it("passes locked values to the source component", () => {
    render(<Configured title="Hello" />);
    expect(document.body.textContent).toContain("Hello x1");
  });

  it("passes non-locked props through", () => {
    render(<Configured title="Hi" />);
    expect(document.body.textContent).toContain("Hi x1");
  });

  it("forwards displayName", () => {
    expect(Configured.displayName).toBe("Demo");
  });

  it("rejects locked props at compile time", () => {
    // @ts-expect-error count is locked
    render(<Configured title="Hello" count={2} />);
    expect(document.body.textContent).toContain("Hello x1");
  });
});

type ConsumerProps = ComponentProps<typeof Configured>;

describe("createConfiguredComponent consumer props", () => {
  it("removes locked props from the consumer API", () => {
    // Locked props are absent from the consumer-facing props: this
    // object literal only type-checks if `count` is still allowed.
    // @ts-expect-error count is locked and must not be in consumer props
    const consumerPropsCheck: ConsumerProps = { title: "x", count: 1 };
    expect(consumerPropsCheck).toBeDefined();
  });
});

describe("createConfiguredComponent ref forwarding (React 19)", () => {
  interface RefSpyProps {
    ref?: unknown;
  }

  function RefSpy({ ref }: RefSpyProps) {
    return <div ref={ref as Ref<HTMLDivElement>} />;
  }

  const RefConfigured = createConfiguredComponent(RefSpy, {});

  it("forwards the ref prop to the source component", () => {
    const ref = createRef<HTMLDivElement>();
    render(<RefConfigured ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
