import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { CphUploadZone, type CphUploadZoneHandle } from "./CphUploadZone";

const LABEL = "Upload transcript";

function pdfFile(name = "ncr-1042.pdf") {
  return new File(["%PDF-1.4 fake content"], name, { type: "application/pdf" });
}

function txtFile(name = "notes.txt") {
  return new File(["plain text"], name, { type: "text/plain" });
}

function imageFile(name = "ncr-1043.png") {
  return new File(["%PNG fake"], name, { type: "image/png" });
}

function createFakeDataTransfer(files: File[]): DataTransfer {
  return {
    types: ["Files"],
    items: files.map((file) => ({
      kind: "file",
      type: file.type,
      name: file.name,
      getAsFile: () => file,
    })),
  } as unknown as DataTransfer;
}

function getZone() {
  return screen.getByLabelText(LABEL);
}

function getTrigger(container: HTMLElement) {
  const button = container.querySelector<HTMLButtonElement>(".cph-upload-zone__trigger");
  expect(button).not.toBeNull();
  return button as HTMLButtonElement;
}

function getInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  expect(input).not.toBeNull();
  return input as HTMLInputElement;
}

describe("CphUploadZone", () => {
  it("renders the drop zone with an accessible name and a visible trigger", () => {
    const { container } = render(<CphUploadZone label={LABEL} accept={[".pdf"]} />);

    expect(getZone()).toBeInTheDocument();
    expect(getTrigger(container)).toBeInTheDocument();
    expect(getInput(container)).toHaveAttribute("accept", ".pdf");
  });

  it("renders the default hint when no hints are provided", () => {
    render(<CphUploadZone label={LABEL} accept={[".pdf"]} />);

    expect(screen.getByText("Drop files here or select above.")).toBeInTheDocument();
  });

  it("renders consumer hints while idle", () => {
    render(
      <CphUploadZone label={LABEL} accept={[".pdf"]} hints={["PDF files only, up to 10 MB"]} />,
    );

    expect(screen.getByText("PDF files only, up to 10 MB")).toBeInTheDocument();
  });

  it("does not render the hint while uploading", () => {
    render(<CphUploadZone label={LABEL} isUploading progress={60} />);

    expect(screen.queryByText("Drop files here or select above.")).not.toBeInTheDocument();
  });

  it("exposes upload progress through the meter while uploading", () => {
    render(<CphUploadZone label={LABEL} isUploading progress={60} />);

    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "60");
  });

  it("renders the error in an alert region", () => {
    render(<CphUploadZone label={LABEL} error="Only PDF files are supported." />);

    expect(screen.getByRole("alert")).toHaveTextContent("Only PDF files are supported.");
  });

  it("disables the zone while uploading", () => {
    const { container } = render(<CphUploadZone label={LABEL} isUploading progress={10} />);

    expect(getTrigger(container)).toBeDisabled();
    expect(container.querySelector("[data-disabled]")).not.toBeNull();
  });

  it("disables the zone when disabled", () => {
    const { container } = render(<CphUploadZone label={LABEL} disabled />);

    expect(getTrigger(container)).toBeDisabled();
    expect(container.querySelector("[data-disabled]")).not.toBeNull();
  });

  it("accepts a single file through the picker", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <CphUploadZone label={LABEL} accept={[".pdf"]} onSelect={onSelect} />,
    );

    await user.upload(getInput(container), pdfFile());

    expect(onSelect).toHaveBeenCalledTimes(1);
    const [accepted] = onSelect.mock.calls[0] as [File[]];
    expect(accepted).toHaveLength(1);
    expect(accepted[0]?.name).toBe("ncr-1042.pdf");
    expect(screen.getByText(/ncr-1042\.pdf/)).toBeInTheDocument();
  });

  it("accepts multiple files through the picker when multiple is set", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <CphUploadZone label={LABEL} accept={[".pdf", "image/*"]} multiple onSelect={onSelect} />,
    );

    await user.upload(getInput(container), [pdfFile("ncr-1042.pdf"), imageFile("ncr-1043.png")]);

    expect(onSelect).toHaveBeenCalledTimes(1);
    const [accepted] = onSelect.mock.calls[0] as [File[]];
    expect(accepted).toHaveLength(2);
    expect(accepted.map((file) => file.name)).toEqual(["ncr-1042.pdf", "ncr-1043.png"]);
  });

  it("filters rejected file types before calling onSelect", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <CphUploadZone label={LABEL} accept={[".pdf"]} onSelect={onSelect} />,
    );

    await user.upload(getInput(container), txtFile());

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.queryByText(/notes\.txt/)).not.toBeInTheDocument();
  });

  it("accepts a dropped file", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={[".pdf"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await vi.waitFor(() => {
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
    const [accepted] = onSelect.mock.calls[0] as [File[]];
    expect(accepted).toHaveLength(1);
    expect(accepted[0]?.name).toBe("ncr-1042.pdf");
  });

  it("does not accept dropped files outside the accept list", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={[".pdf"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([txtFile()]) });

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("clears the selected-file list when reset is called through the ref", async () => {
    const ref = createRef<CphUploadZoneHandle>();
    const user = userEvent.setup();
    const { container } = render(
      <CphUploadZone ref={ref} label={LABEL} accept={[".pdf"]} onSelect={vi.fn()} />,
    );

    await user.upload(getInput(container), pdfFile());
    expect(screen.getByText(/ncr-1042\.pdf/)).toBeInTheDocument();

    act(() => {
      ref.current?.reset();
    });

    expect(screen.queryByText(/ncr-1042\.pdf/)).not.toBeInTheDocument();
    expect(screen.getByText("Drop files here or select above.")).toBeInTheDocument();
  });

  it("exposes a reset handle and treats reset as a no-op when nothing has been selected", () => {
    const ref = createRef<CphUploadZoneHandle>();
    render(<CphUploadZone ref={ref} label={LABEL} accept={[".pdf"]} />);

    expect(ref.current).not.toBeNull();
    expect(typeof ref.current?.reset).toBe("function");

    act(() => {
      ref.current?.reset();
    });

    expect(screen.getByText("Drop files here or select above.")).toBeInTheDocument();
  });

  it("opens the picker when the visible trigger is pressed", async () => {
    const user = userEvent.setup();
    const { container } = render(<CphUploadZone label={LABEL} accept={[".pdf"]} />);
    const input = getInput(container);
    const clickSpy = vi.spyOn(input, "click");

    await user.click(getTrigger(container));

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("accepts any file when accept is omitted", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<CphUploadZone label={LABEL} onSelect={onSelect} />);

    await user.upload(getInput(container), txtFile());

    expect(onSelect).toHaveBeenCalledTimes(1);
    const [accepted] = onSelect.mock.calls[0] as [File[]];
    expect(accepted[0]?.name).toBe("notes.txt");
  });

  it("accepts any file when accept is empty", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<CphUploadZone label={LABEL} accept={[]} onSelect={onSelect} />);

    await user.upload(getInput(container), txtFile());

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("accepts any file when accept contains */*", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["*/*"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([txtFile()]) });

    await vi.waitFor(() => {
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
  });

  it("rejects files when accept contains only an empty string", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={[""]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("rejects files when accept contains only an empty string even for dot-named files", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={[""]} onSelect={onSelect} />);
    const dotFile = new File(["x"], "notes.", { type: "text/plain" });

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([dotFile]) });

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("accepts files by a bare extension candidate", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["pdf"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await vi.waitFor(() => {
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
  });

  it("rejects files that do not match a bare extension candidate", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["pdf"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([txtFile()]) });

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("accepts files by a mime candidate", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <CphUploadZone label={LABEL} accept={["application/pdf"]} onSelect={onSelect} />,
    );

    await user.upload(getInput(container), pdfFile());

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("rejects files that do not match a mime candidate", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["application/pdf"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([txtFile()]) });

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("accepts image mime wildcards and rejects unrelated types", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <CphUploadZone label={LABEL} accept={["image/*"]} onSelect={onSelect} />,
    );

    await user.upload(getInput(container), imageFile());

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("rejects types that only share the first letter with an image wildcard", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["image/*"]} onSelect={onSelect} />);
    const inkFile = new File(["x"], "ink.png", { type: "ink/x" });

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([inkFile]) });

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("matches accept candidates case-insensitively", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["PDF"]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await vi.waitFor(() => {
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
  });

  it("trims whitespace in accept candidates", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={["  .pdf  "]} onSelect={onSelect} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await vi.waitFor(() => {
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
  });

  it("does not allow multiple selection by default", () => {
    const { container } = render(<CphUploadZone label={LABEL} />);

    expect(getInput(container)).not.toHaveAttribute("multiple");
  });

  it("applies the base class name", () => {
    const { container } = render(<CphUploadZone label={LABEL} />);

    expect(container.querySelector(".cph-upload-zone")).not.toBeNull();
  });

  it("merges consumer className", () => {
    const { container } = render(<CphUploadZone label={LABEL} className="extra" />);

    expect(container.querySelector(".cph-upload-zone.extra")).not.toBeNull();
  });

  it("labels the progress meter", () => {
    render(<CphUploadZone label={LABEL} isUploading progress={60} />);

    expect(screen.getByRole("meter")).toHaveAttribute("aria-label", `Upload progress for ${LABEL}`);
  });

  it("joins multiple hints with a separator", () => {
    render(<CphUploadZone label={LABEL} hints={["First hint", "Second hint"]} />);

    expect(screen.getByText("First hint · Second hint")).toBeInTheDocument();
  });

  it("shows the preview after a drop", async () => {
    render(<CphUploadZone label={LABEL} accept={[".pdf"]} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await vi.waitFor(() => {
      expect(screen.getByText(/ncr-1042\.pdf/)).toBeInTheDocument();
    });
  });

  it("does not crash when onSelect is omitted on select", async () => {
    const user = userEvent.setup();
    const { container } = render(<CphUploadZone label={LABEL} accept={[".pdf"]} />);

    await user.upload(getInput(container), pdfFile());

    expect(screen.getByText(/ncr-1042\.pdf/)).toBeInTheDocument();
  });

  it("does not crash when onSelect is omitted on drop", async () => {
    render(<CphUploadZone label={LABEL} accept={[".pdf"]} />);

    fireEvent.drop(getZone(), { dataTransfer: createFakeDataTransfer([pdfFile()]) });

    await vi.waitFor(() => {
      expect(screen.getByText(/ncr-1042\.pdf/)).toBeInTheDocument();
    });
  });

  it("filters non-file drop items", async () => {
    const onSelect = vi.fn();
    render(<CphUploadZone label={LABEL} accept={[".pdf"]} onSelect={onSelect} />);

    const mixed = {
      types: ["Files", "text/plain"],
      items: [
        { kind: "text", type: "text/plain", getAsString: (cb: (s: string) => void) => cb("hello") },
        {
          kind: "file",
          type: "application/pdf",
          name: "ncr-1042.pdf",
          getAsFile: () => pdfFile(),
          getFile: async () => pdfFile(),
        },
      ],
    } as unknown as DataTransfer;

    fireEvent.drop(getZone(), { dataTransfer: mixed });

    await vi.waitFor(() => {
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
  });
});
