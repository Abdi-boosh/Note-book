"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { cn, formatSavedTimestamp } from "@/lib/utils";

export type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";

export function EditorHeader({
  title,
  onTitleChange,
  onTitleCommit,
  onBack,
  saveStatus,
  lastSavedAt,
  onRetrySave,
  wordCount,
  showKnowledge,
  onToggleKnowledge,
  showAiChat,
  onToggleAiChat,
  activeKnowledgeCount,
}: {
  title: string;
  onTitleChange: (nextTitle: string) => void;
  onTitleCommit: (nextTitle: string) => void;
  onBack: () => void;
  saveStatus: SaveStatus;
  lastSavedAt: number;
  onRetrySave: () => void;
  wordCount: number;
  showKnowledge: boolean;
  onToggleKnowledge: () => void;
  showAiChat: boolean;
  onToggleAiChat: () => void;
  activeKnowledgeCount: number;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-paper px-3 sm:px-4">
      {/* Left: Back + Title */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-ink-muted transition-colors hover:bg-canvas hover:text-ink cursor-pointer"
          title="Back to dashboard"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Dashboard</span>
        </button>

        <span className="h-4 w-px shrink-0 bg-line" />

        <input
          type="text"
          aria-label="Document title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onBlur={() => onTitleCommit(title)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.currentTarget.blur();
            }
          }}
          placeholder="Untitled Document"
          className="min-w-0 flex-1 rounded-md bg-transparent px-1.5 py-1 text-sm font-semibold tracking-tight text-ink placeholder:text-ink-subtle transition-colors hover:bg-canvas focus:bg-canvas focus:outline-none focus:ring-2 focus:ring-accent/25"
        />
      </div>

      {/* Right: Save status + Word count + Panel toggles */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden text-[11px] text-ink-subtle md:inline">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>

        <div className="flex items-center gap-1.5 text-[11px]">
          {saveStatus === "saving" ? (
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span className="hidden sm:inline">Saving…</span>
            </span>
          ) : saveStatus === "unsaved" ? (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span className="hidden sm:inline">Unsaved</span>
            </span>
          ) : saveStatus === "error" ? (
            <button
              type="button"
              onClick={onRetrySave}
              className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <AlertTriangle className="h-3 w-3" />
              Retry save
            </button>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 text-ink-subtle"
              title={new Date(lastSavedAt).toLocaleString()}
            >
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              <span className="hidden sm:inline">
                {formatSavedTimestamp(lastSavedAt, now)}
              </span>
            </span>
          )}
        </div>

        <span className="h-4 w-px bg-line" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleKnowledge}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer",
              showKnowledge
                ? "border-line-strong bg-canvas text-ink"
                : "border-transparent bg-transparent text-ink-muted hover:bg-canvas hover:text-ink"
            )}
            aria-pressed={showKnowledge}
            title="Toggle Knowledge sidebar"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Knowledge</span>
            {activeKnowledgeCount > 0 && (
              <span className="rounded-full bg-accent-soft px-1.5 text-[10px] font-semibold text-accent">
                {activeKnowledgeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleAiChat}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer",
              showAiChat
                ? "border-accent/30 bg-accent-soft text-accent"
                : "border-transparent bg-transparent text-ink-muted hover:bg-canvas hover:text-ink"
            )}
            aria-pressed={showAiChat}
            title="Toggle AI Assistant sidebar"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">AI Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
}
