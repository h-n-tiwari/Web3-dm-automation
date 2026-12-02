"use client";

import axios from "axios";
import { isError } from "ethers";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { connectWallet } from "@/lib/utils/subscriptionFeatures";

type Step = 0 | 1 | 2 | 3;

export default function WalletConnect() {
  const router = useRouter();
  const busy = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<Step>(0);

  async function verifyWallet() {
    if (busy.current) return;

    busy.current = true;
    setLoading(true);
    setError("");
    setStep(1); 

    try {
      const { signer, address: walletAddress } = await connectWallet();

      const { data } = await axios.get<{ message: string }>("/api/subscription", {
        params: { walletAddress },
      });

      if (typeof data?.message !== "string") {
        throw new Error("The wallet verification message is unavailable.");
      }

      setStep(2); 
      const signature = await signer.signMessage(data.message);
      const { data: result } = await axios.post<{ verified: boolean }>(
        "/api/subscription",
        { action: "verifyWallet", walletAddress, signature },
      );

      if (result?.verified !== true) throw new Error("Wallet verification failed.");

      setStep(3); 
      await new Promise((resolve) => setTimeout(resolve, 1200));

      router.replace("/dashboard");
      router.refresh();
    } catch (cause) {
      setStep(0); // The flow failed, so reset the glow and let the user retry

      if (axios.isAxiosError<{ error?: string }>(cause)) {
        if (cause.response?.status === 401) router.replace("/login");
        setError(cause.response?.data?.error ?? "Could not verify your wallet.");
      } else if (isError(cause, "ACTION_REJECTED")) {
        setError("You declined the signature request.");
      } else {
        setError(cause instanceof Error ? cause.message : "Could not verify your wallet.");
      }
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-transparent px-4 py-10 text-foreground">
      {/* Animated backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute -left-24 -top-24 h-80 w-80 animate-pulse rounded-full bg-indigo-600/30 blur-3xl motion-reduce:animate-none" />
        <div className="absolute -bottom-28 -right-24 h-96 w-96 animate-pulse rounded-full bg-fuchsia-500/20 blur-3xl [animation-delay:1.5s] motion-reduce:animate-none" />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-cyan-500/15 blur-3xl [animation-delay:0.75s] motion-reduce:animate-none" />
      </div>

      {/* Card with glowing gradient border */}
      <div className="group relative w-full max-w-md">
        <div
          aria-hidden="true"
          className={`absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 blur transition duration-500 group-hover:opacity-100 ${
            step > 0 ? "opacity-100" : "opacity-60"
          }`}
        />

        <div className="relative space-y-6 rounded-3xl border border-card-border bg-card-bg p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          {/* Wallet badge */}
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 opacity-30 motion-reduce:animate-none"
            />
            <span
              aria-hidden="true"
              className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-500/40"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8 text-white"
              >
                <path d="M6.5 6.5v-1A1.5 1.5 0 018 4h8.5a1.5 1.5 0 011.5 1.5v1" />
                <path d="M5.5 6.5h13A2.5 2.5 0 0121 9v9a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 18V9a2.5 2.5 0 012.5-2.5z" />
                <path d="M21 11.5h-4a2 2 0 000 4h4" />
                <circle cx="17.25" cy="13.5" r="0.75" fill="currentColor" stroke="none" />
              </svg>
              <span className="pointer-events-none absolute inset-y-0 left-0 w-full -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:translate-x-full group-hover:transition-transform group-hover:duration-700 group-hover:ease-in-out motion-reduce:hidden" />
            </span>
          </div>

          {/* Heading */}
          <div className="space-y-3 text-center">
            <h1 className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl dark:from-white dark:via-indigo-200 dark:to-fuchsia-200">
              Verify your wallet
            </h1>
            <p className="mx-auto max-w-sm text-base leading-relaxed text-muted">
              Connect MetaMask on Sepolia and sign a message. The signature costs no gas.
            </p>
          </div>

          {/* Info chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300 ring-1 ring-violet-500/30">
              <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400 motion-reduce:animate-none" />
              Sepolia network
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/30">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              No gas fee
            </span>
          </div>

          {/* Steps: each one glows when reached and stays lit afterwards */}
          <ol className="flex items-center gap-2 rounded-2xl border border-card-border bg-background px-2 py-3 text-xs font-medium text-muted sm:gap-3 sm:px-4">
            {/* 1. Connect (indigo glow) */}
            <li
              aria-current={step === 1 ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                {step === 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full bg-indigo-400/70 motion-reduce:animate-none"
                  />
                )}
                <span
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full transition-all duration-500 ${
                    step >= 1
                      ? "scale-110 bg-indigo-700 text-white shadow-[0_0_16px_4px_rgba(99,102,241,0.8)] ring-2 ring-indigo-300"
                      : "bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40"
                  }`}
                >
                  1
                </span>
              </span>
              <span
                className={`transition-colors duration-500 ${
                  step >= 1 ? "text-foreground" : ""
                }`}
              >
                Connect
              </span>
            </li>
            <li
              aria-hidden="true"
              className={`h-px flex-1 bg-gradient-to-r transition-all duration-500 ${
                step >= 2
                  ? "from-indigo-400 to-fuchsia-400 shadow-[0_0_8px_1px_rgba(168,85,247,0.9)]"
                  : "from-indigo-500/50 to-fuchsia-500/50"
              }`}
            />
            {/* 2. Sign (fuchsia glow) */}
            <li
              aria-current={step === 2 ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                {step === 2 && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full bg-fuchsia-400/70 motion-reduce:animate-none"
                  />
                )}
                <span
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full transition-all duration-500 ${
                    step >= 2
                      ? "scale-110 bg-fuchsia-700 text-white shadow-[0_0_16px_4px_rgba(217,70,239,0.8)] ring-2 ring-fuchsia-300"
                      : "bg-fuchsia-500/20 text-fuchsia-300 ring-1 ring-fuchsia-500/40"
                  }`}
                >
                  2
                </span>
              </span>
              <span
                className={`transition-colors duration-500 ${
                  step >= 2 ? "text-foreground" : ""
                }`}
              >
                Sign
              </span>
            </li>
            <li
              aria-hidden="true"
              className={`h-px flex-1 bg-gradient-to-r transition-all duration-500 ${
                step >= 3
                  ? "from-fuchsia-400 to-emerald-400 shadow-[0_0_8px_1px_rgba(52,211,153,0.9)]"
                  : "from-fuchsia-500/50 to-emerald-500/50"
              }`}
            />
            {/* 3. Done (emerald glow) */}
            <li
              aria-current={step === 3 ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                {step === 3 && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70 motion-reduce:animate-none"
                  />
                )}
                <span
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full transition-all duration-500 ${
                    step >= 3
                      ? "scale-110 bg-emerald-700 text-white shadow-[0_0_16px_4px_rgba(16,185,129,0.8)] ring-2 ring-emerald-300"
                      : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                  }`}
                >
                  3
                </span>
              </span>
              <span
                className={`transition-colors duration-500 ${
                  step >= 3 ? "text-foreground" : ""
                }`}
              >
                Done
              </span>
            </li>
          </ol>

          {/* Connect button with a soft pulsing halo while idle */}
          <div className="relative">
            {!loading && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 animate-pulse rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 opacity-40 blur-lg motion-reduce:animate-none"
              />
            )}
            <button
              type="button"
              onClick={verifyWallet}
              disabled={loading}
              aria-busy={loading}
              className="relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 px-6 py-4 text-base font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:brightness-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-card-bg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:brightness-100"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent"
              />
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/20"
              >
                {loading ? (
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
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
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M6.5 6.5v-1A1.5 1.5 0 018 4h8.5a1.5 1.5 0 011.5 1.5v1" />
                    <path d="M5.5 6.5h13A2.5 2.5 0 0121 9v9a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 18V9a2.5 2.5 0 012.5-2.5z" />
                    <path d="M21 11.5h-4a2 2 0 000 4h4" />
                    <circle cx="17.25" cy="13.5" r="0.75" fill="currentColor" stroke="none" />
                  </svg>
                )}
              </span>
              <span>{loading ? "Verifying…" : "Connect MetaMask"}</span>
            </button>
          </div>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-400"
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

          {/* Reassurance */}
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 shrink-0 text-emerald-400"
              aria-hidden="true"
            >
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 018 0v3" />
            </svg>
            <span>Your private keys never leave MetaMask.</span>
          </p>
        </div>

        {/* Top edge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-indigo-300/60 to-transparent"
        />
      </div>
    </main>
  );
}




