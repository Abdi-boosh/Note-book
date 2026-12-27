"use client";

import { ConvexAuthNextjsProvider } from "@convex-dev/auth/nextjs";
import { ConvexReactClient } from "convex/react";
import { ReactNode, useMemo } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => {
    if (!convexUrl) return null;
    return new ConvexReactClient(convexUrl);
  }, []);

  if (!client) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas-subtle p-6">
        <div className="max-w-lg rounded-2xl border border-line bg-paper p-8 shadow-sm">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            Setup Required
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Connect your Convex deployment
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            <code className="rounded bg-canvas px-1.5 py-0.5 text-xs text-ink">
              NEXT_PUBLIC_CONVEX_URL
            </code>{" "}
            is not set yet. Run the commands below in this project folder to
            provision Convex Auth and your database:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-[#1c1d21] p-4 text-xs leading-relaxed text-[#f1f2f5]">
{`npx convex dev
npx @convex-dev/auth
npx convex env set OPENAI_API_KEY "sk-..."`}
          </pre>
          <p className="mt-4 text-xs text-ink-subtle">
            Once <code className="rounded bg-canvas px-1 py-0.5">.env.local</code>{" "}
            is generated, restart <code className="rounded bg-canvas px-1 py-0.5">npm run dev</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ConvexAuthNextjsProvider client={client}>
      {children}
    </ConvexAuthNextjsProvider>
  );
}
