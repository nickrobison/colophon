import type { CommentThreadView } from "@embedpdf/react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfComments } from "./CphPdfComments";

const mocks = vi.hoisted(() => ({
  comments: {
    reply: vi.fn(async () => ({})),
    setStatus: vi.fn(async () => {}),
  },
  annotation: {
    create: vi.fn(async () => ({ annotation: {} })),
  },
  threads: [] as CommentThreadView[],
}));

vi.mock("@embedpdf/react", () => ({
  useComments: () => mocks.comments,
  useAnnotation: () => mocks.annotation,
  useCommentThreads: () => mocks.threads,
}));

vi.mock("../../pdf/pageStateContext", () => ({
  usePdfPageState: () => ({ page: 1, pageCount: 3, goTo: vi.fn(), setPage: vi.fn() }),
}));

const noopReview = { byReviewer: {}, lastChange: null, markedBy: [], statusRefs: [], mine: null };

function makeThread(pageIndex: number, contents: string, mineState?: string): CommentThreadView {
  return {
    pageIndex,
    root: { ref: { kind: "objectNumber", objectNumber: contents.length }, contents } as never,
    replies: [],
    groupedParts: [],
    review: {
      ...noopReview,
      ...(mineState === undefined
        ? {}
        : { mine: { state: mineState, stateModel: "review", by: null, at: null } }),
    },
  } as unknown as CommentThreadView;
}

beforeEach(() => {
  mocks.comments.reply.mockClear();
  mocks.comments.setStatus.mockClear();
  mocks.annotation.create.mockClear();
  mocks.threads.length = 0;
});

describe("CphPdfComments", () => {
  it("renders the empty state when the page has no threads", () => {
    render(<CphPdfComments />);

    expect(
      screen.getByText("No comments on this page. Add a note to begin a thread."),
    ).toBeInTheDocument();
  });

  it("lists the page's threads and resolves a thread", async () => {
    const user = userEvent.setup();
    const thread = makeThread(0, "Looks good to me");
    mocks.threads.push(thread);

    render(<CphPdfComments />);

    expect(screen.getByText("Looks good to me")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Resolve" }));

    await waitFor(() => expect(mocks.comments.setStatus).toHaveBeenCalled());
    expect(mocks.comments.setStatus).toHaveBeenCalledWith(thread.root.ref, "resolved");
  });

  it("shows a resolved thread with a badge and reopens it", async () => {
    const user = userEvent.setup();
    const thread = makeThread(0, "Already handled", "resolved");
    mocks.threads.push(thread);

    render(<CphPdfComments />);

    expect(screen.getByText("Resolved")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reopen" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reopen" }));
    await waitFor(() => expect(mocks.comments.setStatus).toHaveBeenCalled());
    expect(mocks.comments.setStatus).toHaveBeenCalledWith(thread.root.ref, "none");
  });

  it("submits a reply to the first thread and clears the draft", async () => {
    const user = userEvent.setup();
    const thread = makeThread(0, "Looks good to me");
    mocks.threads.push(thread);

    render(<CphPdfComments />);

    const draft = screen.getByLabelText("Add comment");
    await user.type(draft, "Nice catch");
    await user.click(screen.getByRole("button", { name: "Add comment" }));

    await waitFor(() => expect(mocks.comments.reply).toHaveBeenCalled());
    expect(mocks.comments.reply).toHaveBeenCalledWith(thread.root.ref, "Nice catch");
    expect(draft).toHaveValue("");
  });

  it("replies to the thread selected in the list", async () => {
    const user = userEvent.setup();
    const first = makeThread(0, "First thread");
    const second = makeThread(0, "Second thread");
    mocks.threads.push(first, second);

    render(<CphPdfComments />);

    await user.click(screen.getByRole("button", { name: "Second thread" }));
    const draft = screen.getByLabelText("Add comment");
    await user.type(draft, "Replying here");
    await user.click(screen.getByRole("button", { name: "Add comment" }));

    await waitFor(() => expect(mocks.comments.reply).toHaveBeenCalled());
    expect(mocks.comments.reply).toHaveBeenCalledWith(second.root.ref, "Replying here");
    expect(mocks.comments.reply).not.toHaveBeenCalledWith(first.root.ref, expect.anything());
  });

  it("marks the clicked thread as selected in the list", async () => {
    const user = userEvent.setup();
    mocks.threads.push(makeThread(0, "First thread"), makeThread(0, "Second thread"));

    render(<CphPdfComments />);

    await user.click(screen.getByRole("button", { name: "Second thread" }));

    expect(screen.getByRole("button", { name: "Second thread" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "First thread" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("disables the resolve control while a status change is pending", async () => {
    let finish!: () => void;
    mocks.comments.setStatus.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const user = userEvent.setup();
    mocks.threads.push(makeThread(0, "Pending thread"));

    render(<CphPdfComments />);
    await user.click(screen.getByRole("button", { name: "Resolve" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Resolve" })).toBeDisabled());
    finish();
    await waitFor(() => expect(screen.getByRole("button", { name: "Resolve" })).toBeEnabled());
  });

  it("starts a new thread with a note when the page has none", async () => {
    const user = userEvent.setup();
    render(<CphPdfComments />);

    const draft = screen.getByLabelText("Add comment");
    await user.type(draft, "New thought");
    await user.click(screen.getByRole("button", { name: "Add comment" }));

    await waitFor(() => expect(mocks.annotation.create).toHaveBeenCalled());
    expect(mocks.annotation.create).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ subtype: "text", contents: "New thought" }),
    );
    expect(mocks.comments.reply).not.toHaveBeenCalled();
    expect(draft).toHaveValue("");
  });

  it("surfaces a failed reply and keeps the draft", async () => {
    const user = userEvent.setup();
    mocks.comments.reply.mockRejectedValueOnce(new Error("permission-denied"));
    mocks.threads.push(makeThread(0, "Looks good to me"));

    render(<CphPdfComments />);

    const draft = screen.getByLabelText("Add comment");
    await user.type(draft, "Nice catch");
    await user.click(screen.getByRole("button", { name: "Add comment" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The comment could not be saved. Try again.",
    );
    expect(draft).toHaveValue("Nice catch");
  });

  it("submits on Enter and keeps the draft on Shift+Enter", async () => {
    const user = userEvent.setup();
    mocks.threads.push(makeThread(0, "Looks good to me"));

    render(<CphPdfComments />);
    const draft = screen.getByLabelText("Add comment");

    await user.type(draft, "Line one");
    fireEvent.keyDown(draft, { key: "Enter", shiftKey: true });
    expect(mocks.comments.reply).not.toHaveBeenCalled();

    fireEvent.keyDown(draft, { key: "Enter" });
    await waitFor(() =>
      expect(mocks.comments.reply).toHaveBeenCalledWith(
        { kind: "objectNumber", objectNumber: 16 },
        "Line one",
      ),
    );
  });

  it("ignores a second submit while one is in flight", async () => {
    const user = userEvent.setup();
    let releaseReply: (() => void) | undefined;
    mocks.comments.reply.mockImplementation(
      () =>
        new Promise((resolve) => {
          releaseReply = () => resolve({});
        }),
    );
    mocks.threads.push(makeThread(0, "Looks good to me"));

    render(<CphPdfComments />);
    const draft = screen.getByLabelText("Add comment");
    await user.type(draft, "Once only");

    const add = screen.getByRole("button", { name: "Add comment" });
    const first = user.click(add);
    await user.click(add);
    releaseReply?.();
    await first;

    expect(mocks.comments.reply).toHaveBeenCalledTimes(1);
  });

  it("collapses and expands the panel", async () => {
    const user = userEvent.setup();
    render(<CphPdfComments />);

    expect(
      screen.getByText("No comments on this page. Add a note to begin a thread."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Collapse" }));

    expect(
      screen.queryByText("No comments on this page. Add a note to begin a thread."),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Expand" }));

    expect(
      screen.getByText("No comments on this page. Add a note to begin a thread."),
    ).toBeInTheDocument();
  });

  it("lists only the threads of the requested page", () => {
    mocks.threads.push(makeThread(0, "On page one"), makeThread(1, "On page two"));

    render(<CphPdfComments page={2} />);

    expect(screen.getByText("On page two")).toBeInTheDocument();
    expect(screen.queryByText("On page one")).not.toBeInTheDocument();
  });
});
