import "@testing-library/jest-dom/vitest";

// jsdom does not implement IntersectionObserver, which React Aria's
// SheetOverlay uses to detect when a sheet has entered the viewport.
class IntersectionObserverStub {
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}
window.IntersectionObserver ??= IntersectionObserverStub as unknown as typeof IntersectionObserver;
