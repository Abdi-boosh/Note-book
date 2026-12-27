import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { BrandMark } from "@/components/ui/BrandMark";

export default function AuthPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas-subtle">
      <header className="flex h-16 items-center justify-between px-6">
        <Link href="/">
          <BrandMark />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-16 pt-6">
        <Suspense
          fallback={
            <div className="h-[380px] w-full max-w-[420px] animate-pulse rounded-2xl border border-line bg-paper" />
          }
        >
          <AuthForm />
        </Suspense>
      </main>
    </div>
  );
}
