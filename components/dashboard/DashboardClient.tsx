"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  BookOpen,
  FilePlus2,
  FileText,
  Loader2,
  LogOut,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { getDocumentExcerpt } from "@/lib/editor-content";
import { formatShortDate } from "@/lib/utils";

export function DashboardClient() {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();

  const user = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const documents = useQuery(api.documents.list, isAuthenticated ? {} : "skip");

  const createDocument = useMutation(api.documents.create);
  const renameDocument = useMutation(api.documents.rename);
  const deleteDocument = useMutation(api.documents.remove);

  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [renamingDoc, setRenamingDoc] = useState<{
    id: Id<"documents">;
    title: string;
  } | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<{
    id: Id<"documents">;
    title: string;
  } | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth");
    }
  }, [authLoading, isAuthenticated, router]);

  const filteredDocs = useMemo(() => {
    if (!documents) return [];
    const query = search.trim().toLowerCase();
    if (!query) return documents;
    return documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(query) ||
        doc.plainText.toLowerCase().includes(query)
    );
  }, [documents, search]);

  const handleCreate = async () => {
    setActionError(null);
    setCreating(true);
    try {
      const id = await createDocument({ title: "Untitled Document" });
      router.push(`/documents/${id}`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not create document."
      );
      setCreating(false);
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingDoc) return;
    setActionError(null);
    setBusyAction(true);
    try {
      await renameDocument({
        documentId: renamingDoc.id,
        title: renamingDoc.title,
      });
      setRenamingDoc(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not rename document."
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDoc) return;
    setActionError(null);
    setBusyAction(true);
    try {
      await deleteDocument({ documentId: deletingDoc.id });
      setDeletingDoc(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete document."
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleSignOut = async () => {
    setActionError(null);
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not sign out."
      );
    } finally {
      setSigningOut(false);
    }
  };

  const displayName = user?.name || user?.email?.split("@")[0] || "Writer";

  return (
    <div className="min-h-screen bg-canvas-subtle">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/dashboard">
            <BrandMark />
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-xs font-medium text-ink">{displayName}</div>
              {user?.email && (
                <div className="text-[11px] text-ink-subtle">{user.email}</div>
              )}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {actionError && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="rounded px-2 py-0.5 font-medium hover:bg-red-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {/* Heading + New Document CTA */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Your Documents
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Open a draft to keep writing, or start a new document with its own
              reference knowledge.
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleCreate}
            disabled={creating || !isAuthenticated}
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FilePlus2 className="h-4 w-4" />
            )}
            <span>New document</span>
          </Button>
        </div>

        {/* Search bar (when user has docs) */}
        {documents && documents.length > 0 && (
          <div className="mt-7 flex items-center justify-between gap-4">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <Input
                type="search"
                placeholder="Search documents…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <span className="hidden text-xs text-ink-subtle sm:inline">
              {filteredDocs.length}{" "}
              {filteredDocs.length === 1 ? "document" : "documents"}
            </span>
          </div>
        )}

        {/* Loading state */}
        {authLoading || documents === undefined ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl border border-line bg-paper"
              />
            ))}
          </div>
        ) : documents.length === 0 ? (
          /* Empty state */
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-paper px-6 py-16 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              No documents yet
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-ink-muted">
              Create your first document, paste plain-text notes as knowledge,
              and write alongside OpenAI.
            </p>
            <Button
              variant="accent"
              size="lg"
              className="mt-6"
              onClick={handleCreate}
              disabled={creating}
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FilePlus2 className="h-4 w-4" />
              )}
              <span>Create your first document</span>
            </Button>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-line bg-paper p-10 text-center">
            <p className="text-sm text-ink-muted">
              No documents match &ldquo;{search}&rdquo;.
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={() => setSearch("")}
            >
              Clear search
            </Button>
          </div>
        ) : (
          /* Document grid */
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocs.map((doc) => (
              <div
                key={doc._id}
                className="group relative flex flex-col justify-between rounded-2xl border border-line bg-paper p-5 shadow-2xs transition-all hover:border-line-strong hover:shadow-sm"
              >
                <Link
                  href={`/documents/${doc._id}`}
                  className="flex flex-1 flex-col focus-visible:outline-none"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink-muted transition-colors group-hover:bg-accent-soft group-hover:text-accent">
                      <FileText className="h-4 w-4" />
                    </div>
                  </div>

                  <h2 className="mt-4 line-clamp-1 text-[15px] font-semibold tracking-tight text-ink group-hover:text-accent">
                    {doc.title}
                  </h2>

                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                    {getDocumentExcerpt(doc.plainText, 145)}
                  </p>
                </Link>

                <div className="mt-5 flex items-center justify-between border-t border-line/70 pt-3.5 text-[11px] text-ink-subtle">
                  <div className="flex items-center gap-3">
                    <span>Saved {formatShortDate(doc.lastSavedAt)}</span>
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <BookOpen className="h-3 w-3" />
                      {doc.knowledgeCount}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() =>
                        setRenamingDoc({ id: doc._id, title: doc.title })
                      }
                      className="rounded-md p-1.5 text-ink-subtle hover:bg-canvas hover:text-ink cursor-pointer"
                      aria-label={`Rename ${doc.title}`}
                      title="Rename"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeletingDoc({ id: doc._id, title: doc.title })
                      }
                      className="rounded-md p-1.5 text-ink-subtle hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      aria-label={`Delete ${doc.title}`}
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Rename Modal */}
      <Dialog
        open={Boolean(renamingDoc)}
        onClose={() => !busyAction && setRenamingDoc(null)}
        title="Rename document"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <Input
            autoFocus
            value={renamingDoc?.title ?? ""}
            onChange={(e) =>
              setRenamingDoc((prev) =>
                prev ? { ...prev, title: e.target.value } : null
              )
            }
            placeholder="Document title"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRenamingDoc(null)}
              disabled={busyAction}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={busyAction}>
              {busyAction ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                "Save name"
              )}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deletingDoc)}
        onClose={() => !busyAction && setDeletingDoc(null)}
        title="Delete document?"
        description="This permanently removes the document along with its attached knowledge notes and AI chat history."
        maxWidth="max-w-md"
      >
        <div className="rounded-xl border border-line bg-canvas-subtle px-3.5 py-2.5 text-sm font-medium text-ink">
          {deletingDoc?.title}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setDeletingDoc(null)}
            disabled={busyAction}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleDeleteConfirm}
            disabled={busyAction}
          >
            {busyAction ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Delete permanently"
            )}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
