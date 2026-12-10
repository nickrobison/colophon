---
name: uploadzone
description: Use CphUploadZone for file selection with drag-and-drop and progress. onSelect supplies selected files; upload state via isUploading + progress; error display via error prop. Call reset() through a ref to clear the internal file list.
sources:
  - ../../src/components/CphUploadZone/CphUploadZone.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon UploadZone

`CphUploadZone` wraps react-aria `DropZone` + `FileTrigger`. Selection flows through `onSelect`;
the consumer drives upload state (`isUploading` / `progress`) and error display (`error`).

## Correct pattern

```tsx
import { CphUploadZone } from "@nickrobison/colophon";

<CphUploadZone
  label="Upload transcript"
  accept={[".pdf"]}
  hints={["PDF files only"]}
  onSelect={(files) => setFiles(files)}
/>;
```

## Clearing the selected files

The zone keeps its selected-file list in internal state. Clear it when the hosting surface
(e.g. a dialog) closes or reopens by calling `reset()` through a ref:

```tsx
import { CphUploadZone, type CphUploadZoneHandle } from "@nickrobison/colophon";
import { useRef } from "react";

const zoneRef = useRef<CphUploadZoneHandle>(null);

<CphUploadZone ref={zoneRef} label="Upload transcript" accept={[".pdf"]} />;

// later, e.g. when the dialog closes:
zoneRef.current?.reset();
```

`reset()` only clears the zone's internal file list. It does not call `onSelect` and
does not change upload or error state; if you mirror files from `onSelect` into your
own state, clear that state at the same call site.

Remounting the zone by changing its `key` also clears the list, but it drops focus state.

## Anti-patterns

- Do NOT render a raw `<input type="file">` yourself; use the component's picker.
- Do NOT put upload logic (network calls, progress simulation) inside the component; the consumer
  supplies `isUploading` / `progress` and renders errors via `error`.
- Do NOT force a remount with a changing `key` just to clear files when a ref is available; use
  `ref.current.reset()` instead.

## Must not do

- No hand-rolled progress bars; use the Meter via `isUploading` and `progress`.
- No accepting files outside the `accept` list; the component filters and surfaces nothing silently.
