"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";

export default function Login() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleGoogleSignIn() {
    setLoading(true);
    setError("");

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/wallet",
      });

      if (result.error) {
        setError(result.error.message || "Google sign-in failed.");
      }
    } catch {
      setError("Could not start Google sign-in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative isolate flex min-h-screen w-full items-center justify-center overflow-hidden bg-transparent px-4 py-10">
      {/* Animated backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute -left-24 -top-24 h-80 w-80 animate-pulse rounded-full bg-fuchsia-600/30 blur-3xl motion-reduce:animate-none" />
        <div className="absolute -bottom-28 -right-24 h-96 w-96 animate-pulse rounded-full bg-cyan-500/20 blur-3xl [animation-delay:1.5s] motion-reduce:animate-none" />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-indigo-600/20 blur-3xl [animation-delay:0.75s] motion-reduce:animate-none" />
      </div>

      {/* Card with glowing gradient border */}
      <div className="group relative w-full max-w-md">
        <div
          aria-hidden="true"
          className="absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-400 opacity-60 blur transition duration-500 group-hover:opacity-100"
        />

        <div className="relative rounded-3xl border border-card-border bg-card-bg p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          {/* Logo badge */}
          <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-500 opacity-30 motion-reduce:animate-none"
            />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/40">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8 text-white"
                aria-hidden="true"
              >
                <path d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8 text-center">
            <h1 className="bg-gradient-to-r from-indigo-700 via-fuchsia-700 to-cyan-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl dark:from-white dark:via-fuchsia-200 dark:to-cyan-200">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-muted">
              Sign in to continue to your dashboard
            </p>
          </div>

          {/* Google button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            aria-busy={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-mist-100 px-5 py-3.5 text-base font-semibold text-slate-900 shadow-lg shadow-black/30 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-card-bg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {loading ? (
              <svg
                className="h-5 w-5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
                />
              </svg>
            )}
            <span>{loading ? "Connecting..." : "Continue with Google"}</span>
          </button>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4m0 4h.01" />
              </svg>
              <span>{error}</span>
            </p>
          )}

          {/* Footer */}
          <div className="mt-8 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-foreground/15" />
            <span>Secured with Google sign-in</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-foreground/15" />
          </div>
        </div>
      </div>
    </div>
  );
}
