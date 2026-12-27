"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export function AuthForm() {
  const { signIn } = useAuthActions();
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialFlow =
    searchParams.get("mode") === "signUp" ? "signUp" : "signIn";
  const [flow, setFlow] = useState<"signIn" | "signUp">(initialFlow);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "signUp" || mode === "signIn") {
      setFlow(mode);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await signIn("password", {
        email: normalizedEmail,
        password,
        flow,
        ...(flow === "signUp" && name.trim() ? { name: name.trim() } : {}),
      });
      router.replace("/dashboard");
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      if (raw.toLowerCase().includes("already exists")) {
        setError("An account with this email already exists. Try signing in.");
      } else if (
        raw.toLowerCase().includes("invalidsecret") ||
        raw.toLowerCase().includes("invalidaccountid") ||
        raw.toLowerCase().includes("invalid")
      ) {
        setError("Incorrect email or password. Please try again.");
      } else if (raw.toLowerCase().includes("8 characters")) {
        setError("Password must be at least 8 characters long.");
      } else {
        setError(
          flow === "signUp"
            ? "Could not create your account. Check your details and try again."
            : "Could not sign in. Please check your email and password."
        );
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] rounded-2xl border border-line bg-paper p-7 shadow-sm sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {flow === "signIn" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {flow === "signIn"
            ? "Sign in to access your documents and reference notes."
            : "Start writing documents grounded in your own knowledge."}
        </p>
      </div>

      {/* Mode toggle */}
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-canvas p-1 border border-line">
        <button
          type="button"
          onClick={() => {
            setFlow("signIn");
            setError(null);
          }}
          className={cn(
            "h-8.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
            flow === "signIn"
              ? "bg-paper text-ink shadow-2xs"
              : "text-ink-muted hover:text-ink"
          )}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setFlow("signUp");
            setError(null);
          }}
          className={cn(
            "h-8.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
            flow === "signUp"
              ? "bg-paper text-ink shadow-2xs"
              : "text-ink-muted hover:text-ink"
          )}
        >
          Sign up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {flow === "signUp" && (
          <div>
            <label
              htmlFor="auth-name"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Full name <span className="text-ink-subtle">(optional)</span>
            </label>
            <Input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Maya Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-xs font-medium text-ink"
          >
            Email address
          </label>
          <Input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mb-1.5 block text-xs font-medium text-ink"
          >
            Password
          </label>
          <Input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={
              flow === "signIn" ? "current-password" : "new-password"
            }
            placeholder={
              flow === "signIn" ? "Enter your password" : "At least 8 characters"
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="mt-2 w-full"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {flow === "signIn" ? "Signing in…" : "Creating account…"}
            </>
          ) : (
            <>
              {flow === "signIn" ? "Sign in" : "Create account"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-ink-muted">
        {flow === "signIn" ? "New to Note Keber? " : "Already have an account? "}
        <button
          type="button"
          onClick={() => {
            setFlow(flow === "signIn" ? "signUp" : "signIn");
            setError(null);
          }}
          className="font-medium text-accent hover:underline cursor-pointer"
        >
          {flow === "signIn" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
