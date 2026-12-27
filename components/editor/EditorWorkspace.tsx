"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ArrowLeft, FileWarning, Loader2 } from "lucide-react";
import { EditorHeader, type SaveStatus } from "./EditorHeader";
import { KnowledgeSidebar } from "./KnowledgeSidebar";
import {
  RichTextEditor,
  type RichTextEditorHandle,
  type SelectionSnapshot,
} from "./RichTextEditor";
import { AiChatSidebar } from "./AiChatSidebar";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function EditorWorkspace({ documentId }: { documentId: string }) {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const docId = documentId as Id<"documents">;

  const doc = useQuery(
    api.documents.get,
    isAuthenticated ? { documentId: docId } : "skip"
  );
  const knowledgeItems = useQuery(
    api.knowledge.listByDocument,
    isAuthenticated ? { documentId: docId } : "skip"
  );
  const chatMessages = useQuery(
    api.chat.listByDocument,
    isAuthenticated ? { documentId: docId } : "skip"
  );

  const updateContent = useMutation(api.documents.updateContent);
  const renameDocument = useMutation(api.documents.rename);
  const updateEditStatus = useMutation(api.chat.updateEditStatus);

  const editorRef = useRef<RichTextEditorHandle | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSnapshotRef = useRef<{
    contentJson: string;
    plainText: string;
    wordCount: number;
  } | null>(null);

  const [title, setTitle] = useState("");
  const [titleInitialized, setTitleInitialized] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => Date.now());
  const [wordCount, setWordCount] = useState(0);
  const [docCharCount, setDocCharCount] = useState(0);

  const [showKnowledge, setShowKnowledge] = useState(true);
  const [showAiChat, setShowAiChat] = useState(true);
  const [selectedPassage, setSelectedPassage] =
    useState<SelectionSnapshot | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth");
    }
  }, [authLoading, isAuthenticated, router]);

  // Sync initial document metadata when loaded
  useEffect(() => {
    if (doc && !titleInitialized) {
      setTitle(doc.title);
      setLastSavedAt(doc.lastSavedAt);
      setWordCount(doc.wordCount);
      setDocCharCount(doc.plainText.length);
      setTitleInitialized(true);
    }
  }, [doc, titleInitialized]);

  const flushContentSave = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    const pending = pendingSnapshotRef.current;
    if (!pending) return;

    setSaveStatus("saving");
    try {
      const result = await updateContent({
        documentId: docId,
        contentJson: pending.contentJson,
        plainText: pending.plainText,
        wordCount: pending.wordCount,
      });
      pendingSnapshotRef.current = null;
      setLastSavedAt(result.lastSavedAt);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }, [docId, updateContent]);

  const handleEditorUpdate = useCallback(
    (snapshot: {
      contentJson: string;
      plainText: string;
      wordCount: number;
    }) => {
      pendingSnapshotRef.current = snapshot;
      setWordCount(snapshot.wordCount);
      setDocCharCount(snapshot.plainText.length);
      setSaveStatus("unsaved");

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        void flushContentSave();
      }, 750);
    },
    [flushContentSave]
  );

  // Flush pending edits on tab hide / close
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pendingSnapshotRef.current) {
        void flushContentSave();
        e.preventDefault();
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden" && pendingSnapshotRef.current) {
        void flushContentSave();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [flushContentSave]);

  const handleTitleCommit = async (nextTitle: string) => {
    const cleaned = nextTitle.trim() || "Untitled Document";
    setTitle(cleaned);
    if (doc && cleaned === doc.title) return;

    setSaveStatus("saving");
    try {
      const result = await renameDocument({
        documentId: docId,
        title: cleaned,
      });
      setTitle(result.title);
      setLastSavedAt(result.lastSavedAt);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  };

  const handleBack = async () => {
    await flushContentSave();
    router.push("/dashboard");
  };

  const handleApplyProposedEdit = async ({
    messageId,
    mode,
    content,
    selectionRange,
  }: {
    messageId: Id<"chatMessages">;
    mode: "append" | "replace_selection" | "replace_document";
    content: string;
    selectionRange?: { from: number; to: number } | null;
  }) => {
    editorRef.current?.applyEdit({
      mode,
      markdown: content,
      selectionRange,
    });
    try {
      await updateEditStatus({ messageId, status: "applied" });
    } catch {
      // Edit is already applied locally; autosave will persist the document.
    }
    // Trigger swift save after AI edit
    setTimeout(() => {
      void flushContentSave();
    }, 100);
  };

  const activeKnowledgeCount = (knowledgeItems ?? []).filter(
    (k) => k.isEnabled
  ).length;

  // Loading state
  if (authLoading || doc === undefined) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-canvas-subtle text-ink-muted">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
        <p className="text-xs">Opening document…</p>
      </div>
    );
  }

  // Document deleted or inaccessible
  if (doc === null) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas-subtle p-6">
        <div className="max-w-md rounded-2xl border border-line bg-paper p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-canvas text-ink-muted">
            <FileWarning className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-semibold text-ink">
            Document not found
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            This document may have been deleted or belongs to another account.
          </p>
          <Link href="/dashboard" className="mt-6 inline-block">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-paper">
      <EditorHeader
        title={title}
        onTitleChange={setTitle}
        onTitleCommit={handleTitleCommit}
        onBack={handleBack}
        saveStatus={saveStatus}
        lastSavedAt={lastSavedAt}
        onRetrySave={flushContentSave}
        wordCount={wordCount}
        showKnowledge={showKnowledge}
        onToggleKnowledge={() => setShowKnowledge((v) => !v)}
        showAiChat={showAiChat}
        onToggleAiChat={() => setShowAiChat((v) => !v)}
        activeKnowledgeCount={activeKnowledgeCount}
      />

      {/* 3-Pane Workspace Body */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar: Knowledge (overlay drawer on < lg, docked on lg+) */}
        {showKnowledge && (
          <>
            <div
              className="fixed inset-0 top-14 z-30 bg-[#181816]/25 lg:hidden"
              onClick={() => setShowKnowledge(false)}
            />
            <div
              className={cn(
                "fixed bottom-0 left-0 top-14 z-40 w-[300px] shadow-xl lg:static lg:z-auto lg:w-[290px] lg:shrink-0 lg:shadow-none xl:w-[310px]"
              )}
            >
              <KnowledgeSidebar
                documentId={doc._id}
                items={knowledgeItems ?? []}
                documentCharCount={docCharCount}
                onCloseMobile={() => setShowKnowledge(false)}
              />
            </div>
          </>
        )}

        {/* Center Pane: Rich Text Document Editor */}
        <RichTextEditor
          ref={editorRef}
          documentId={doc._id}
          initialContentJson={doc.contentJson}
          activeKnowledgeCount={activeKnowledgeCount}
          onEditorUpdate={handleEditorUpdate}
          onAskAiWithSelection={(sel) => {
            setSelectedPassage(sel);
            setShowAiChat(true);
          }}
        />

        {/* Right Sidebar: AI Writing Chat (overlay drawer on < lg, docked on lg+) */}
        {showAiChat && (
          <>
            <div
              className="fixed inset-0 top-14 z-30 bg-[#181816]/25 lg:hidden"
              onClick={() => setShowAiChat(false)}
            />
            <div
              className={cn(
                "fixed bottom-0 right-0 top-14 z-40 w-[340px] max-w-[92vw] shadow-xl lg:static lg:z-auto lg:w-[350px] lg:shrink-0 lg:shadow-none xl:w-[380px]"
              )}
            >
              <AiChatSidebar
                documentId={doc._id}
                messages={chatMessages ?? []}
                activeKnowledgeCount={activeKnowledgeCount}
                selectedPassage={selectedPassage}
                onClearSelection={() => setSelectedPassage(null)}
                getDocumentPlainText={() =>
                  editorRef.current?.getPlainText() ?? doc.plainText
                }
                onApplyProposedEdit={handleApplyProposedEdit}
                onCloseMobile={() => setShowAiChat(false)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
