import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  Sparkles,
  Undo2,
  Wand2,
} from "lucide-react";
import { LandingNav } from "@/components/landing/LandingNav";
import { BrandMark } from "@/components/ui/BrandMark";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas-subtle text-ink">
      <LandingNav />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pt-16 pb-16 sm:pt-24 sm:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1 text-xs font-medium text-ink-muted shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Plain-text knowledge meets AI co-writing
            </div>

            <h1 className="font-display text-5xl leading-[1.06] tracking-tight text-[#121210] sm:text-6xl lg:text-7xl">
              Write documents grounded in{" "}
              <span className="italic text-accent">everything you know.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Attach research notes, briefs, transcripts, or outlines directly
              beside your draft. Write with a calm rich-text editor while an
              OpenAI assistant reads your context, cites your sources, and edits
              right alongside you.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/auth?mode=signUp"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-6 text-sm font-medium text-paper shadow-sm transition-colors hover:bg-[#2c2c28] sm:w-auto"
              >
                Start writing free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auth"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-6 text-sm font-medium text-ink shadow-2xs transition-colors hover:bg-canvas sm:w-auto"
              >
                Sign in to workspace
              </Link>
            </div>
          </div>

          {/* 3-Pane Editorial Workspace Preview */}
          <div className="mx-auto mt-16 max-w-5xl rounded-2xl border border-line-strong/70 bg-paper p-2 shadow-[0_24px_60px_-28px_rgba(24,24,22,0.22)]">
            <div className="overflow-hidden rounded-xl border border-line bg-paper">
              {/* Mock top header */}
              <div className="flex h-11 items-center justify-between border-b border-line bg-canvas-subtle px-4">
                <div className="flex items-center gap-3 text-xs text-ink-muted">
                  <span className="text-ink-subtle">← Dashboard</span>
                  <span className="h-3.5 w-px bg-line" />
                  <span className="font-medium text-ink">
                    Q4 Product Launch Brief
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-subtle">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Saved just now
                </span>
              </div>

              {/* 3 Panes */}
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Knowledge Sidebar Mock */}
                <div className="border-b border-line bg-canvas p-4 md:col-span-3 md:border-r md:border-b-0">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Knowledge
                    </span>
                    <span className="rounded bg-paper px-1.5 py-0.5 text-[10px] font-medium text-ink-muted border border-line">
                      + Add
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="rounded-lg border border-accent/30 bg-paper p-2.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">
                          User Research Notes
                        </span>
                        <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-accent text-paper">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                        68% of writers cite switching tabs between docs and
                        notes as their biggest blocker...
                      </p>
                    </div>
                    <div className="rounded-lg border border-line bg-paper p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">
                          Brand Tone Guide
                        </span>
                        <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-accent text-paper">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                        Direct, warm, concise sentences. Avoid hype and vague
                        claims.
                      </p>
                    </div>
                    <div className="rounded-lg border border-line bg-paper/60 p-2.5 opacity-65">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">
                          Old Draft Notes
                        </span>
                        <span className="h-3.5 w-3.5 rounded border border-line-strong bg-paper" />
                      </div>
                      <p className="mt-1 text-[11px] text-ink-subtle">
                        Muted from AI context
                      </p>
                    </div>
                  </div>
                </div>

                {/* Center Rich Text Mock */}
                <div className="border-b border-line bg-paper p-6 md:col-span-5 md:border-r md:border-b-0">
                  <div className="mb-4 flex items-center gap-2 border-b border-line pb-2.5 text-[11px] text-ink-subtle">
                    <span className="rounded bg-canvas px-1.5 py-0.5 font-semibold text-ink">
                      H2
                    </span>
                    <span className="px-1 font-bold text-ink">B</span>
                    <span className="px-1 italic">I</span>
                    <span className="px-1 underline">U</span>
                    <span className="mx-1 h-3 w-px bg-line" />
                    <span className="px-1">• List</span>
                    <span className="px-1">“ Quote</span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-ink">
                    Why we built a unified writing desk
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-ink-muted">
                    Teams spend hours copying context across scattered notes,
                    research summaries, and chat tabs. In our latest interviews,{" "}
                    <span className="rounded bg-accent-soft px-1 text-ink">
                      68% of writers pointed to tab-switching as their single
                      biggest focus killer.
                    </span>
                  </p>
                  <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
                    With Note Keber, reference text stays pinned beside your
                    draft — giving both you and your AI partner one shared
                    source of truth.
                  </p>
                </div>

                {/* Right AI Chat Mock */}
                <div className="bg-canvas-subtle p-4 md:col-span-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                      <Sparkles className="h-3 w-3 text-accent" />
                      AI Assistant
                    </span>
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                      2 sources active
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="ml-6 rounded-xl rounded-tr-sm bg-ink px-3 py-2 text-[11.5px] text-paper">
                      Add an opening statistic from my research notes using our
                      brand tone.
                    </div>
                    <div className="rounded-xl rounded-tl-sm border border-line bg-paper p-3 text-[11.5px] leading-relaxed text-ink-muted shadow-2xs">
                      I pulled the tab-switching statistic from{" "}
                      <span className="font-medium text-ink">
                        User Research Notes
                      </span>{" "}
                      and kept the phrasing direct per{" "}
                      <span className="font-medium text-ink">
                        Brand Tone Guide
                      </span>
                      .
                      <div className="mt-2.5 rounded-lg border border-accent/25 bg-accent-soft/60 p-2.5">
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-accent">
                          Proposed Edit · Replace Selection
                        </div>
                        <p className="mt-1 text-[11px] text-ink">
                          “68% of writers pointed to tab-switching as their
                          single biggest focus killer.”
                        </p>
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className="rounded-md bg-accent px-2 py-1 text-[10px] font-medium text-paper">
                            Apply to doc
                          </span>
                          <span className="rounded-md border border-line bg-paper px-2 py-1 text-[10px] text-ink-muted">
                            Dismiss
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-line bg-paper py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Everything you need to think, reference, and write in one place.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                No clunky file uploads or mystery prompts. Just plain-text
                knowledge you control, a fast rich-text editor, and a grounded
                OpenAI collaborator.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-line bg-canvas-subtle p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-accent shadow-2xs border border-line">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-ink">
                  1. Attach plain-text knowledge
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Paste notes, research snippets, specs, or quotes into the left
                  sidebar of any document. Toggle sources on or off anytime to
                  focus your AI context.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-canvas-subtle p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-accent shadow-2xs border border-line">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-ink">
                  2. Write with rich formatting
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Draft with headings, lists, quotes, code blocks, links, and
                  alignment. Everything autosaves smoothly to Convex with live
                  timestamps.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-canvas-subtle p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-accent shadow-2xs border border-line">
                  <Wand2 className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-ink">
                  3. Co-edit safely with OpenAI
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Highlight text for quick AI rewrites or chat in the right
                  sidebar. Review proposed edits, apply with one click, and undo
                  anytime.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 rounded-2xl border border-line bg-canvas px-6 py-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-2 font-medium text-ink">
                <Undo2 className="h-4 w-4 text-accent" />
                Every AI edit is undoable with Ctrl/Cmd + Z
              </span>
              <span className="hidden h-4 w-px bg-line sm:inline-block" />
              <span>Powered by Convex Auth, realtime database &amp; OpenAI</span>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <h2 className="font-display text-4xl tracking-tight text-ink sm:text-5xl">
            Ready to write with better context?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
            Create your free account and start your first knowledge-grounded
            document in seconds.
          </p>
          <div className="mt-7">
            <Link
              href="/auth?mode=signUp"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-6 text-sm font-medium text-paper shadow-sm transition-colors hover:bg-accent-hover"
            >
              Create your account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <BrandMark size="sm" />
          <p className="text-xs text-ink-subtle">
            Note Keber — Built with Next.js, Convex, Tiptap &amp; OpenAI.
          </p>
        </div>
      </footer>
    </div>
  );
}
