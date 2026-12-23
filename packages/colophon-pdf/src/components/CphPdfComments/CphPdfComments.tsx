import {
  useAnnotation,
  useCommentThreads,
  useComments,
  type CommentThreadView,
} from "@embedpdf/react";
import { CphBadge, CphButton, composeClassName } from "@nickrobison/colophon";
import { useId, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { GridList, GridListItem } from "react-aria-components";

import { usePdfPageState } from "../../pdf/pageStateContext";

export interface CphPdfCommentsProps {
  /**
   * 1-based page whose threads are listed; omit to use the stage's current
   * page.
   */
  page?: number;
  className?: string;
}

const EMPTY_MESSAGE = "No comments on this page. Add a note to begin a thread.";
const RESOLVED_STATE = "resolved";
const COMPOSER_ERROR = "The comment could not be saved. Try again.";
const STATE_ERROR = "The comment state could not be changed. Try again.";

function isResolved(thread: CommentThreadView): boolean {
  return thread.review.mine?.state === RESOLVED_STATE;
}

function threadKey(thread: CommentThreadView): string {
  return JSON.stringify(thread.root.ref);
}

interface CommentThreadRowProps {
  thread: CommentThreadView;
  selected: boolean;
  pending: boolean;
  onSelect: () => void;
  onToggleResolved: () => void;
}

function CommentThreadRow({
  thread,
  selected,
  pending,
  onSelect,
  onToggleResolved,
}: Readonly<CommentThreadRowProps>) {
  const resolved = isResolved(thread);
  return (
    <GridListItem
      id={threadKey(thread)}
      textValue={thread.root.contents ?? ""}
      className="cph-pdf-comments__entry"
    >
      <CphButton
        variant="text"
        className="cph-pdf-comments__select"
        aria-pressed={selected}
        onPress={onSelect}
      >
        <span className="cph-pdf-comments__text">{thread.root.contents}</span>
      </CphButton>
      {resolved ? (
        <CphBadge tone="sage" className="cph-pdf-comments__badge">
          Resolved
        </CphBadge>
      ) : null}
      <CphButton
        variant="text"
        className="cph-pdf-comments__resolve"
        isDisabled={pending}
        onPress={onToggleResolved}
      >
        {resolved ? "Reopen" : "Resolve"}
      </CphButton>
    </GridListItem>
  );
}

interface CommentComposerProps {
  draftId: string;
  draft: string;
  pending: boolean;
  onDraftChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onDraftKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onSubmit: () => void;
}

function CommentComposer({
  draftId,
  draft,
  pending,
  onDraftChange,
  onDraftKeyDown,
  onSubmit,
}: Readonly<CommentComposerProps>) {
  return (
    <div className="cph-pdf-comments__composer">
      <label className="cph-pdf-comments__label" htmlFor={draftId}>
        Add comment
      </label>
      <textarea
        id={draftId}
        className="cph-pdf-comments__textarea"
        value={draft}
        onChange={onDraftChange}
        onKeyDown={onDraftKeyDown}
        rows={3}
      />
      <CphButton
        variant="primary"
        onPress={onSubmit}
        isDisabled={draft.trim().length === 0 || pending}
      >
        Add comment
      </CphButton>
    </div>
  );
}

/**
 * Collapsible comments panel for one page: the thread list, the composer, and
 * the per-thread resolve action. Selecting a thread aims the composer's
 * reply; on a page without threads the composer starts a new thread with a
 * note annotation. Threads come from the annotation plugin's comment store;
 * persistence flows through the same adapter as any other annotation.
 */
export function CphPdfComments({ page, className }: Readonly<CphPdfCommentsProps>) {
  const { page: currentPage } = usePdfPageState();
  const comments = useComments();
  const annotation = useAnnotation();
  const threads = useCommentThreads();

  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const draftId = useId();

  const pageIndex = (page ?? currentPage) - 1;
  const visible = threads.filter((thread) => thread.pageIndex === pageIndex);
  const target = visible.find((thread) => threadKey(thread) === selected) ?? visible[0] ?? null;

  const submit = async () => {
    const text = draft.trim();
    if (text.length === 0 || pending) return;
    setPending(true);
    setError(null);
    try {
      if (target === null) {
        // A page without threads has nothing to reply to: the note itself
        // starts one (the annotation plugin builds the thread around it).
        await annotation.create(pageIndex, {
          subtype: "text",
          rect: { x: 24, y: 24, width: 24, height: 24 },
          contents: text,
          icon: "comment",
        });
      } else {
        await comments.reply(target.root.ref, text);
      }
      setDraft("");
      setPending(false);
    } catch {
      setError(COMPOSER_ERROR);
      setPending(false);
    }
  };

  const toggleResolved = async (thread: CommentThreadView) => {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await comments.setStatus(thread.root.ref, isResolved(thread) ? "none" : RESOLVED_STATE);
      setPending(false);
    } catch {
      setError(STATE_ERROR);
      setPending(false);
    }
  };

  const onDraftChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(event.target.value);
  };

  const onDraftKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <section className={composeClassName("cph-pdf-comments", className)} data-open={open}>
      <div className="cph-pdf-comments__header">
        <h2 className="cph-pdf-comments__title">Comments</h2>
        <CphButton
          variant="text"
          className="cph-pdf-comments__collapse"
          aria-expanded={open}
          onPress={() => setOpen((value) => !value)}
        >
          {open ? "Collapse" : "Expand"}
        </CphButton>
      </div>
      {open ? (
        <>
          <GridList
            aria-label="Comments"
            className="cph-pdf-comments__list"
            items={visible}
            selectionMode="none"
            dependencies={[selected, pending, toggleResolved]}
            renderEmptyState={() => <div className="cph-pdf-comments__empty">{EMPTY_MESSAGE}</div>}
          >
            {(thread) => {
              const key = threadKey(thread);
              return (
                <CommentThreadRow
                  thread={thread}
                  selected={key === selected}
                  pending={pending}
                  onSelect={() => setSelected(key)}
                  onToggleResolved={() => void toggleResolved(thread)}
                />
              );
            }}
          </GridList>
          {error ? (
            <p className="cph-pdf-comments__error" role="alert">
              {error}
            </p>
          ) : null}
          <CommentComposer
            draftId={draftId}
            draft={draft}
            pending={pending}
            onDraftChange={onDraftChange}
            onDraftKeyDown={onDraftKeyDown}
            onSubmit={() => void submit()}
          />
        </>
      ) : null}
    </section>
  );
}
