"use client";

import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export function LandingNav() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas-subtle/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="focus-visible:outline-none">
          <BrandMark />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {!isLoading && isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-[#2c2c28]"
            >
              Open Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth"
                className="inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/auth?mode=signUp"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-[#2c2c28]"
              >
                Get started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
