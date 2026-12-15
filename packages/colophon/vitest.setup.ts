import "@testing-library/jest-dom/vitest";

// jsdom does not implement IntersectionObserver, which React Aria's
// SheetOverlay uses to detect when a sheet has entered the viewport.
class IntersectionObserverStub {
  observe() {
    // no-op: jsdom stub, nothing to observe
  }
  unobserve() {
    // no-op: jsdom stub, nothing to unobserve
  }
  disconnect() {
    // no-op: jsdom stub, no connection to close
  }
}
if (typeof window !== "undefined" && window.IntersectionObserver === undefined) {
  window.IntersectionObserver = IntersectionObserverStub as unknown as typeof IntersectionObserver;
}
