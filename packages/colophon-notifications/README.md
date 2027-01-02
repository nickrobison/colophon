# @nickrobison/colophon-notifications

Colophon Notifications — toast + notification-center components built on sonner headless.

Status: in development (unreleased).

APIs may change before the first publish.

## Usage

Import the shipped styles before rendering the components:

```ts
import "@nickrobison/colophon/foundation.css";
import "@nickrobison/colophon/components.css";
import "@nickrobison/colophon-notifications/notifications-tokens.css";
import "@nickrobison/colophon-notifications/components.css";
```

`notifications-tokens.css` carries the notification-scoped token families;
`components.css` carries the toast and pane styles. It declares the canonical
cascade layer order, references `@nickrobison/colophon/theme.css`, and scans
only its own source via `@source` so package-local utilities survive published
builds regardless of CSS import order.

## Quickstart

```tsx
import { CphToaster, CphNotificationCenter, notify } from "@nickrobison/colophon-notifications";

function Notifications() {
  return (
    <>
      <CphToaster />
      <CphNotificationCenter />
      <button onClick={() => notify.success("Job submitted")}>Submit</button>
    </>
  );
}
```

`notify.success` / `notify.error` / `notify.info` / `notify.warning` fire a
toast (upper right by default) and record the notification in the shared
store. `CphToaster` renders the headless sonner `Toaster` with Colophon
unstyled class wiring; sonner owns stacking (capped at four), timers,
swipe, and ARIA. Toasts are plain sonner messages by default; pass
`body: CphToastBody` in a `notify()` call to opt that toast into the tone and
dismissal metadata line and the pause-aware auto-dismiss timer bar.
`duration: "manual"` and zero `Duration` values are persistent with no countdown.
`notify` accepts `CphDuration | "manual"` and `DEFAULT_TOAST_DURATION` is a typed
`CphDuration`.

## CphToastBody copy overrides

The toast metadata line is `tone · <duration copy>`. `metaSeparator` (default
`" · "`) and `formatDuration` (default formats `"Manual"`, `"Closes in Xs"`,
and `"Closes in Xms"`) override it.

## Notification center

`CphNotificationCenter` renders a bell trigger with the unread count and a
slide-over pane (Activity ledger / Notifications) listing the recorded
notifications with mark-read, mark-all-read, and clear actions.

## Imperative API

- `notify.dismiss(id?)` / `notify.dismissAll()` dismiss sonner toasts.
- `recordNotification(input)`, `updateNotification(id, patch)`,
  `markNotificationRead(id)`, `markAllNotificationsRead()`,
  `clearNotifications()`, `getUnreadCount()`, `getNotifications()` manage the
  notification history.
- `useCphNotifications()` subscribes React components to the store.

## Components

| Component               | Purpose                                                   |
| ----------------------- | --------------------------------------------------------- |
| `CphToaster`            | Headless sonner `Toaster` with Colophon classNames.       |
| `CphToastBody`          | Opt-in toast metadata line, copy, and timer bar renderer. |
| `CphNotificationCenter` | Bell trigger + slide-over notification pane.              |

## Scripts

| Script               | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `build`              | Type-check, then bundle with Vite.                    |
| `lint`               | `tsc --noEmit` against the package tsconfig.          |
| `test`               | Vitest with V8 coverage.                              |
| `storybook`          | Storybook dev server on port 6414.                    |
| `build-storybook`    | Static Storybook build.                               |
| `test-storybook`     | Run story interaction + a11y tests (Firefox, WebKit). |
| `test:e2e`           | Playwright e2e against the built Storybook.           |
| `playwright:install` | Install Firefox + WebKit browsers.                    |

## License

MIT
