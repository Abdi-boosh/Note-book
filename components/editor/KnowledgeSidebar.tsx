"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import {
  BookOpen,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Textarea } from "@/components/ui/Input";
import { cn, countWords, estimateTokens } from "@/lib/utils";

const CONTEXT_TOKEN_SOFT_LIMIT = 20_000;

export function KnowledgeSidebar({
  documentId,
  items,
  documentCharCount,
  onCloseMobile,
}: {
  documentId: Id<"documents">;
  items: Doc<"knowledgeItems">[];
  documentCharCount: number;
  onCloseMobile?: () => void;
}) {
  const addKnowledge = useMutation(api.knowledge.add);
  const updateKnowledge = useMutation(api.knowledge.update);
  const removeKnowledge = useMutation(api.knowledge.remove);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Doc<"knowledgeItems"> | null>(
    null
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeItems = items.filter((item) => item.isEnabled);
  const activeKnowledgeChars = activeItems.reduce(
    (sum, item) => sum + item.content.length,
    0
  );
  const estimatedTotalTokens = estimateTokens(
    activeKnowledgeChars + documentCharCount
  );
  const usagePct = Math.min(
    100,
    Math.round((estimatedTotalTokens / CONTEXT_TOKEN_SOFT_LIMIT) * 100)
  );

  const openAddModal = () => {
    setEditingItem(null);
    setTitle("");
    setContent("");
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: Doc<"knowledgeItems">) => {
    setEditingItem(item);
    setTitle(item.title);
    setContent(item.content);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError("Please give this knowledge note a short title.");
      return;
    }
    if (!content.trim()) {
      setFormError("Please paste or type some plain-text content.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await updateKnowledge({
          knowledgeId: editingItem._id,
          title: title.trim(),
          content: content.trim(),
        });
      } else {
        await addKnowledge({
          documentId,
          title: title.trim(),
          content: content.trim(),
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save knowledge note."
      );
    } finally {
      setSaving(false);
    }
  };

  const [sidebarError, setSidebarError] = useState<string | null>(null);

  const handleToggle = async (item: Doc<"knowledgeItems">) => {
    setSidebarError(null);
    try {
      await updateKnowledge({
        knowledgeId: item._id,
        isEnabled: !item.isEnabled,
      });
    } catch (err) {
      setSidebarError(
        err instanceof Error ? err.message : "Could not update note."
      );
    }
  };

  const handleDelete = async (id: Id<"knowledgeItems">) => {
    setSidebarError(null);
    try {
      await removeKnowledge({ knowledgeId: id });
    } catch (err) {
      setSidebarError(
        err instanceof Error ? err.message : "Could not delete note."
      );
    }
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-line bg-canvas">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 text-ink-muted" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Knowledge
          </h2>
          <span className="rounded-full bg-paper px-1.5 py-0.5 text-[10px] font-medium text-ink-subtle border border-line">
            {activeItems.length}/{items.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" onClick={openAddModal}>
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-ink-subtle hover:bg-paper hover:text-ink lg:hidden cursor-pointer"
              aria-label="Close knowledge panel"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Knowledge list */}
      <div className="thin-scroll flex-1 overflow-y-auto p-3">
        {sidebarError && (
          <div className="mb-2.5 flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700">
            <span>{sidebarError}</span>
            <button
              type="button"
              onClick={() => setSidebarError(null)}
              className="shrink-0 rounded p-0.5 text-red-600 hover:bg-red-100 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        {items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-paper/70 p-4 text-center">
            <p className="text-xs font-medium text-ink">
              No reference notes yet
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              Add plain-text notes, research snippets, briefs, or style guides.
              The AI uses them as context whenever you write.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={openAddModal}
            >
              <Plus className="h-3.5 w-3.5" />
              Add first note
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => {
              const words = countWords(item.content);
              return (
                <div
                  key={item._id}
                  className={cn(
                    "group rounded-xl border bg-paper p-3 transition-all",
                    item.isEnabled
                      ? "border-line shadow-2xs hover:border-line-strong"
                      : "border-line/70 opacity-60"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleToggle(item)}
                      className={cn(
                        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer",
                        item.isEnabled
                          ? "border-accent bg-accent text-paper"
                          : "border-line-strong bg-paper hover:border-ink-muted"
                      )}
                      aria-label={
                        item.isEnabled
                          ? `Exclude "${item.title}" from AI context`
                          : `Include "${item.title}" in AI context`
                      }
                      title={
                        item.isEnabled
                          ? "Active in AI context (click to mute)"
                          : "Muted (click to include in AI context)"
                      }
                    >
                      {item.isEnabled && <Check className="h-2.5 w-2.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="truncate text-xs font-semibold text-ink">
                        {item.title}
                      </div>
                      <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-ink-muted">
                        {item.content}
                      </p>
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2 text-[10px] text-ink-subtle">
                    <span>
                      {words} {words === 1 ? "word" : "words"} ·{" "}
                      {item.isEnabled ? "Active" : "Muted"}
                    </span>
                    <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded p-1 hover:bg-canvas hover:text-ink cursor-pointer"
                        aria-label={`Edit ${item.title}`}
                        title="View / Edit"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="rounded p-1 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        aria-label={`Delete ${item.title}`}
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Token / Context budget footer */}
      <div className="border-t border-line bg-paper/70 px-4 py-3">
        <div className="flex items-center justify-between text-[10px] text-ink-muted">
          <span>Active AI context</span>
          <span className="font-medium tabular-nums">
            ~{estimatedTotalTokens.toLocaleString()} /{" "}
            {CONTEXT_TOKEN_SOFT_LIMIT.toLocaleString()} tokens
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              usagePct > 85
                ? "bg-amber-500"
                : usagePct > 0
                  ? "bg-accent"
                  : "bg-transparent"
            )}
            style={{ width: `${usagePct}%` }}
          />
        </div>
        {usagePct > 85 && (
          <p className="mt-1.5 text-[10px] text-amber-700">
            Context is getting large — mute unused notes for sharper AI edits.
          </p>
        )}
      </div>

      {/* Add / Edit Plain-Text Knowledge Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editingItem ? "Edit knowledge note" : "Add reference knowledge"}
        description="Paste plain text such as notes, research facts, briefs, or quotes. Only active notes are sent as context to OpenAI."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              htmlFor="knowledge-title"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Title
            </label>
            <Input
              id="knowledge-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Customer Interview Summary"
              maxLength={120}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="knowledge-content"
                className="block text-xs font-medium text-ink"
              >
                Plain-text content
              </label>
              <span className="text-[11px] tabular-nums text-ink-subtle">
                {content.length.toLocaleString()} / 50,000 chars
              </span>
            </div>
            <Textarea
              id="knowledge-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or write plain-text facts, bullet points, transcripts, or guidelines…"
              className="min-h-[220px] font-normal"
              maxLength={50_000}
            />
          </div>

          {formError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving…
                </>
              ) : editingItem ? (
                "Save changes"
              ) : (
                "Add to document"
              )}
            </Button>
          </div>
        </form>
      </Dialog>
    </aside>
  );
}
