"use client";

import { useState, useRef, useEffect } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import {
  BookOpen,
  Check,
  Copy,
  Loader2,
  SendHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { cn } from "@/lib/utils";
import type { SelectionSnapshot } from "./RichTextEditor";

const STARTER_PROMPTS = [
  "Draft an opening paragraph using my knowledge notes.",
  "Create a clear outline based on my reference notes.",
  "Check what key details from my notes are still missing.",
];

const MODE_LABELS: Record<
  "append" | "replace_selection" | "replace_document",
  string
> = {
  append: "Append to document",
  replace_selection: "Replace selection",
  replace_document: "Replace document",
};

export function AiChatSidebar({
  documentId,
  messages,
  activeKnowledgeCount,
  selectedPassage,
  onClearSelection,
  getDocumentPlainText,
  onApplyProposedEdit,
  onCloseMobile,
}: {
  documentId: Id<"documents">;
  messages: Doc<"chatMessages">[];
  activeKnowledgeCount: number;
  selectedPassage: SelectionSnapshot | null;
  onClearSelection: () => void;
  getDocumentPlainText: () => string;
  onApplyProposedEdit: (params: {
    messageId: Id<"chatMessages">;
    mode: "append" | "replace_selection" | "replace_document";
    content: string;
    selectionRange?: { from: number; to: number } | null;
  }) => Promise<void>;
  onCloseMobile?: () => void;
}) {
  const sendChatMessage = useAction(api.ai.sendChatMessage);
  const updateEditStatus = useMutation(api.chat.updateEditStatus);
  const clearChat = useMutation(api.chat.clearByDocument);

  const [prompt, setPrompt] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  // Remember selection ranges associated with pending messages so Apply replaces cleanly
  const selectionRangeMap = useRef<Map<string, { from: number; to: number }>>(
    new Map()
  );
  const lastSubmittedRange = useRef<{ from: number; to: number } | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  useEffect(() => {
    const latestAssistant = [...messages]
      .reverse()
      .find((m) => m.role === "assistant" && m.proposedEdit);
    if (
      latestAssistant &&
      lastSubmittedRange.current &&
      !selectionRangeMap.current.has(latestAssistant._id)
    ) {
      selectionRangeMap.current.set(
        latestAssistant._id,
        lastSubmittedRange.current
      );
      lastSubmittedRange.current = null;
    }
  }, [messages]);

  const submitPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setError(null);
    setPrompt("");

    const activeSelection = selectedPassage;
    if (activeSelection) {
      lastSubmittedRange.current = {
        from: activeSelection.from,
        to: activeSelection.to,
      };
      onClearSelection();
    } else {
      lastSubmittedRange.current = null;
    }

    try {
      const result = await sendChatMessage({
        documentId,
        prompt: trimmed,
        documentPlainText: getDocumentPlainText(),
        selectedText: activeSelection?.text,
      });
      if (!result.ok) {
        setError(result.error);
        setPrompt(trimmed);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach OpenAI. Please try again."
      );
      setPrompt(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitPrompt(prompt);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleConfirmClear = async () => {
    setClearing(true);
    try {
      await clearChat({ documentId });
      setClearDialogOpen(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <aside className="flex h-full w-full flex-col border-l border-line bg-canvas-subtle">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line bg-paper/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            AI Assistant
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
              activeKnowledgeCount > 0
                ? "bg-accent-soft text-accent"
                : "bg-canvas text-ink-subtle"
            )}
            title="Active knowledge notes included in AI prompts"
          >
            <BookOpen className="h-2.5 w-2.5" />
            {activeKnowledgeCount}{" "}
            {activeKnowledgeCount === 1 ? "note" : "notes"}
          </span>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="rounded-md p-1 text-ink-subtle hover:bg-canvas hover:text-ink cursor-pointer"
              title="Clear chat history"
              aria-label="Clear chat history"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-ink-subtle hover:bg-canvas hover:text-ink lg:hidden cursor-pointer"
              aria-label="Close AI chat panel"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="thin-scroll flex-1 overflow-y-auto px-3.5 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center">
            <div className="rounded-2xl border border-line bg-paper p-4 text-center shadow-2xs">
              <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-sm font-semibold text-ink">
                Co-write with OpenAI
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Ask questions, draft new sections, or rewrite passages. Every
                reply automatically references your active knowledge notes.
              </p>
            </div>

            <div className="mt-4 space-y-1.5">
              <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                Try asking
              </p>
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => submitPrompt(item)}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-left text-xs text-ink-muted transition-colors hover:border-line-strong hover:text-ink cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg._id}
                className={cn(
                  "flex flex-col",
                  msg.role === "user" ? "items-end" : "items-start"
                )}
              >
                {msg.selectedContext && (
                  <div className="mb-1 max-w-[92%] rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-[10.5px] italic text-ink-muted line-clamp-2">
                    &ldquo;{msg.selectedContext}&rdquo;
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                    msg.role === "user"
                      ? "rounded-tr-sm bg-ink text-paper"
                      : "rounded-tl-sm border border-line bg-paper text-ink shadow-2xs"
                  )}
                >
                  {msg.content}
                </div>

                {/* Proposed Document Edit Card */}
                {msg.proposedEdit && (
                  <div className="mt-2 w-full rounded-xl border border-accent/25 bg-paper p-3 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-accent">
                        {MODE_LABELS[msg.proposedEdit.mode]}
                      </span>
                      {msg.proposedEdit.status === "applied" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                          <Check className="h-2.5 w-2.5" />
                          Applied
                        </span>
                      )}
                      {msg.proposedEdit.status === "dismissed" && (
                        <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-subtle">
                          Dismissed
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] font-medium text-ink">
                      {msg.proposedEdit.summary}
                    </p>

                    {msg.proposedEdit.citedKnowledgeTitles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {msg.proposedEdit.citedKnowledgeTitles.map((title) => (
                          <span
                            key={title}
                            className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent"
                          >
                            <BookOpen className="h-2.5 w-2.5" />
                            {title}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="thin-scroll mt-2.5 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line bg-canvas-subtle p-2.5 text-[11px] leading-relaxed text-ink-muted">
                      {msg.proposedEdit.content}
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5">
                      {msg.proposedEdit.status === "pending" && (
                        <>
                          <Button
                            variant="accent"
                            size="sm"
                            onClick={() =>
                              onApplyProposedEdit({
                                messageId: msg._id,
                                mode: msg.proposedEdit!.mode,
                                content: msg.proposedEdit!.content,
                                selectionRange: selectionRangeMap.current.get(
                                  msg._id
                                ),
                              })
                            }
                          >
                            <Check className="h-3 w-3" />
                            Apply to document
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateEditStatus({
                                messageId: msg._id,
                                status: "dismissed",
                              })
                            }
                          >
                            Dismiss
                          </Button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(msg._id, msg.proposedEdit!.content)
                        }
                        className="ml-auto inline-flex h-7 items-center gap-1 rounded-md px-2 text-[10.5px] font-medium text-ink-subtle hover:bg-canvas hover:text-ink cursor-pointer"
                        title="Copy proposed text"
                      >
                        {copiedId === msg._id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-line bg-paper px-3.5 py-2.5 text-xs text-ink-muted shadow-2xs w-fit">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                <span>Reading notes &amp; drafting…</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-line bg-paper p-3">
        {error && (
          <div className="mb-2 flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] leading-snug text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="shrink-0 rounded p-0.5 text-red-600 hover:bg-red-100 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        {selectedPassage && (
          <div className="mb-2 flex items-start justify-between gap-2 rounded-lg border border-accent/25 bg-accent-soft/60 px-2.5 py-1.5">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-accent">
                Selected passage
              </div>
              <p className="truncate text-[11px] text-ink-muted">
                {selectedPassage.text}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="shrink-0 rounded p-0.5 text-ink-subtle hover:bg-paper hover:text-ink cursor-pointer"
              aria-label="Clear selected passage"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitPrompt(prompt);
          }}
          className="flex items-end gap-2 rounded-xl border border-line bg-canvas-subtle p-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15"
        >
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI to write, edit, or reference your notes…"
            className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent px-2 py-1 text-xs leading-relaxed text-ink placeholder:text-ink-subtle focus:outline-none"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !prompt.trim()}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-paper transition-colors hover:bg-accent-hover disabled:opacity-40 cursor-pointer"
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <SendHorizontal className="h-3.5 w-3.5" />
            )}
          </button>
        </form>
        <p className="mt-1.5 px-1 text-[10px] text-ink-subtle">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>

      {/* Clear chat dialog */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => !clearing && setClearDialogOpen(false)}
        title="Clear chat history?"
        description="This removes all AI messages for this document. Your document and knowledge notes will stay untouched."
        maxWidth="max-w-sm"
      >
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setClearDialogOpen(false)}
            disabled={clearing}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleConfirmClear}
            disabled={clearing}
          >
            {clearing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Clear chat"
            )}
          </Button>
        </div>
      </Dialog>
    </aside>
  );
}
