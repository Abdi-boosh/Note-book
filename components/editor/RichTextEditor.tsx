"use client";

import {
  forwardRef,
  useImperativeHandle,
  useState,
  useCallback,
  useRef,
} from "react";
import { BubbleMenu, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  BookOpen,
  Code,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  MessageSquarePlus,
  Minus,
  Quote,
  Redo2,
  Sparkles,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from "lucide-react";
import {
  markdownToSafeHtml,
  parseTiptapContent,
} from "@/lib/editor-content";
import { cn, countWords } from "@/lib/utils";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export interface SelectionSnapshot {
  text: string;
  from: number;
  to: number;
}

export interface RichTextEditorHandle {
  applyEdit: (params: {
    mode: "append" | "replace_selection" | "replace_document";
    markdown: string;
    selectionRange?: { from: number; to: number } | null;
  }) => void;
  getPlainText: () => string;
  getSnapshot: () => {
    contentJson: string;
    plainText: string;
    wordCount: number;
  };
}

function ToolbarButton({
  active,
  disabled,
  onClick,
  title,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={cn(
        "inline-flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none",
        active
          ? "bg-accent-soft text-accent"
          : "text-ink-muted hover:bg-canvas hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-4 w-px shrink-0 bg-line" />;
}

export const RichTextEditor = forwardRef<
  RichTextEditorHandle,
  {
    documentId: Id<"documents">;
    initialContentJson: string;
    activeKnowledgeCount: number;
    onEditorUpdate: (snapshot: {
      contentJson: string;
      plainText: string;
      wordCount: number;
    }) => void;
    onAskAiWithSelection: (selection: SelectionSnapshot) => void;
  }
>(function RichTextEditor(
  {
    documentId,
    initialContentJson,
    activeKnowledgeCount,
    onEditorUpdate,
    onAskAiWithSelection,
  },
  ref
) {
  const quickInlineEdit = useAction(api.ai.quickInlineEdit);

  const [inlineBusy, setInlineBusy] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const lastSavedLinkHref = useRef("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder:
          "Start writing your document… or ask the AI assistant on the right to draft using your knowledge notes.",
      }),
      CharacterCount,
    ],
    content: parseTiptapContent(initialContentJson),
    editorProps: {
      attributes: {
        class: "tiptap-editor",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const plainText = ed.getText({ blockSeparator: "\n\n" });
      onEditorUpdate({
        contentJson: JSON.stringify(ed.getJSON()),
        plainText,
        wordCount: countWords(plainText),
      });
    },
  });

  useImperativeHandle(
    ref,
    () => ({
      applyEdit: ({ mode, markdown, selectionRange }) => {
        if (!editor) return;
        const safeHtml = markdownToSafeHtml(markdown);
        if (!safeHtml.trim()) return;

        if (mode === "replace_document") {
          editor.chain().focus().setContent(safeHtml, true).run();
          return;
        }

        if (
          mode === "replace_selection" &&
          selectionRange &&
          selectionRange.to > selectionRange.from &&
          selectionRange.to <= editor.state.doc.content.size
        ) {
          editor
            .chain()
            .focus()
            .insertContentAt(selectionRange, safeHtml)
            .run();
          return;
        }

        // Default: append cleanly to the end of the document
        editor.chain().focus("end").insertContent(safeHtml).run();
      },
      getPlainText: () =>
        editor ? editor.getText({ blockSeparator: "\n\n" }) : "",
      getSnapshot: () => {
        if (!editor) {
          return {
            contentJson: initialContentJson,
            plainText: "",
            wordCount: 0,
          };
        }
        const plainText = editor.getText({ blockSeparator: "\n\n" });
        return {
          contentJson: JSON.stringify(editor.getJSON()),
          plainText,
          wordCount: countWords(plainText),
        };
      },
    }),
    [editor, initialContentJson]
  );

  const openLinkModal = useCallback(() => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    lastSavedLinkHref.current = prev ?? "";
    setLinkUrl(prev ?? "https://");
    setLinkDialogOpen(true);
  }, [editor]);

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const normalized =
        /^https?:\/\//i.test(trimmed) || trimmed.startsWith("mailto:")
          ? trimmed
          : `https://${trimmed}`;
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: normalized })
        .run();
    }
    setLinkDialogOpen(false);
  };

  const handleQuickEdit = async (
    instruction: "improve" | "shorten" | "expand" | "rewrite_with_knowledge"
  ) => {
    if (!editor || inlineBusy) return;
    const { from, to } = editor.state.selection;
    if (to <= from) return;
    const selectedText = editor.state.doc.textBetween(from, to, "\n").trim();
    if (!selectedText) return;

    setInlineBusy(instruction);
    setInlineError(null);
    try {
      const res = await quickInlineEdit({
        documentId,
        selectedText,
        instruction,
        documentPlainText: editor.getText({ blockSeparator: "\n\n" }),
      });
      if (!res.ok) {
        setInlineError(res.error);
        setTimeout(() => setInlineError(null), 6500);
        return;
      }
      const safeHtml = markdownToSafeHtml(res.text);
      editor.chain().focus().insertContentAt({ from, to }, safeHtml).run();
    } catch (err) {
      setInlineError(
        err instanceof Error ? err.message : "Inline AI edit failed."
      );
      setTimeout(() => setInlineError(null), 5500);
    } finally {
      setInlineBusy(null);
    }
  };

  const handleSendSelectionToChat = () => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (to <= from) return;
    const text = editor.state.doc.textBetween(from, to, "\n").trim();
    if (!text) return;
    onAskAiWithSelection({ text, from, to });
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-paper">
      {/* Rich-Text Formatting Toolbar */}
      <div className="thin-scroll flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-line bg-canvas-subtle px-3 py-2">
        <ToolbarButton
          title="Undo (Ctrl/Cmd+Z)"
          disabled={!editor?.can().undo()}
          onClick={() => editor?.chain().focus().undo().run()}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Redo (Ctrl/Cmd+Shift+Z)"
          disabled={!editor?.can().redo()}
          onClick={() => editor?.chain().focus().redo().run()}
        >
          <Redo2 className="h-3.5 w-3.5" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Heading 1"
          active={editor?.isActive("heading", { level: 1 })}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <Heading1 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 2"
          active={editor?.isActive("heading", { level: 2 })}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 3"
          active={editor?.isActive("heading", { level: 3 })}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <Heading3 className="h-3.5 w-3.5" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Bold (Ctrl/Cmd+B)"
          active={editor?.isActive("bold")}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic (Ctrl/Cmd+I)"
          active={editor?.isActive("italic")}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Underline (Ctrl/Cmd+U)"
          active={editor?.isActive("underline")}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Strikethrough"
          active={editor?.isActive("strike")}
          onClick={() => editor?.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-3.5 w-3.5" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Bullet list"
          active={editor?.isActive("bulletList")}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered list"
          active={editor?.isActive("orderedList")}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Blockquote"
          active={editor?.isActive("blockquote")}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Inline code"
          active={editor?.isActive("code")}
          onClick={() => editor?.chain().focus().toggleCode().run()}
        >
          <Code className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Code block"
          active={editor?.isActive("codeBlock")}
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
        >
          <FileCode2 className="h-3.5 w-3.5" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Align left"
          active={editor?.isActive({ textAlign: "left" })}
          onClick={() => editor?.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Align center"
          active={editor?.isActive({ textAlign: "center" })}
          onClick={() => editor?.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="Align right"
          active={editor?.isActive({ textAlign: "right" })}
          onClick={() => editor?.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight className="h-3.5 w-3.5" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Insert or edit link"
          active={editor?.isActive("link")}
          onClick={openLinkModal}
        >
          <Link2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        {editor?.isActive("link") && (
          <ToolbarButton
            title="Remove link"
            onClick={() =>
              editor.chain().focus().extendMarkRange("link").unsetLink().run()
            }
          >
            <Unlink className="h-3.5 w-3.5" />
          </ToolbarButton>
        )}
        <ToolbarButton
          title="Horizontal divider"
          onClick={() => editor?.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="h-3.5 w-3.5" />
        </ToolbarButton>
      </div>

      {/* Inline AI Error Toast */}
      {inlineError && (
        <div className="mx-auto mt-3 max-w-2xl px-6">
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
            {inlineError}
          </div>
        </div>
      )}

      {/* Centered Paper Canvas */}
      <div className="thin-scroll relative flex-1 overflow-y-auto px-6 py-10 sm:px-12 sm:py-12">
        <div className="mx-auto max-w-[720px]">
          {editor && (
            <BubbleMenu
              editor={editor}
              tippyOptions={{ duration: 150, placement: "top" }}
              shouldShow={({ state }) => {
                const { from, to } = state.selection;
                return to - from > 2;
              }}
            >
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-line-strong bg-paper p-1 shadow-lg">
                <span className="flex items-center gap-1 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                  {inlineBusy ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Sparkles className="h-3 w-3" />
                  )}
                  AI
                </span>
                <button
                  type="button"
                  disabled={Boolean(inlineBusy)}
                  onClick={() => handleQuickEdit("improve")}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium text-ink hover:bg-canvas disabled:opacity-50 cursor-pointer"
                >
                  Improve
                </button>
                <button
                  type="button"
                  disabled={Boolean(inlineBusy)}
                  onClick={() => handleQuickEdit("shorten")}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium text-ink hover:bg-canvas disabled:opacity-50 cursor-pointer"
                >
                  Shorten
                </button>
                <button
                  type="button"
                  disabled={Boolean(inlineBusy)}
                  onClick={() => handleQuickEdit("expand")}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium text-ink hover:bg-canvas disabled:opacity-50 cursor-pointer"
                >
                  Expand
                </button>
                {activeKnowledgeCount > 0 && (
                  <button
                    type="button"
                    disabled={Boolean(inlineBusy)}
                    onClick={() => handleQuickEdit("rewrite_with_knowledge")}
                    className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2 py-1 text-[11px] font-medium text-accent hover:bg-[#e1e9fb] disabled:opacity-50 cursor-pointer"
                  >
                    <BookOpen className="h-3 w-3" />
                    Use notes
                  </button>
                )}
                <span className="mx-0.5 h-3.5 w-px bg-line" />
                <button
                  type="button"
                  disabled={Boolean(inlineBusy)}
                  onClick={handleSendSelectionToChat}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer"
                  title="Send selected passage to AI Chat"
                >
                  <MessageSquarePlus className="h-3 w-3" />
                  Chat
                </button>
              </div>
            </BubbleMenu>
          )}

          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Link Insert Dialog */}
      <Dialog
        open={linkDialogOpen}
        onClose={() => setLinkDialogOpen(false)}
        title="Insert link"
        maxWidth="max-w-sm"
      >
        <form onSubmit={applyLink} className="space-y-4">
          <Input
            autoFocus
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setLinkDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save link
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
});
