"use client";

import { authClient } from "@/lib/auth-client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StatusIndicator from "@/components/status-indicator";
import { FaXTwitter } from "react-icons/fa6";

export default function ConnectAccounts({
  isTwitterConnected,
}: {
  isTwitterConnected: boolean;
}) {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const router = useRouter();
  const [disconnecting, setDisconnecting] = useState<boolean>(false);
  const [showDisconnected, setShowDisconnected] = useState<boolean>(false);

  useEffect(() => {
    if (!showDisconnected) return;

    const timer = setTimeout(() => {
      setShowDisconnected(false);
    }, 60_000);

    return () => clearTimeout(timer);
  }, [showDisconnected]);

  async function handleConnectTwitter() {
    setLoading(true);
    setError("");

    try {
      const { error: linkError } = await authClient.linkSocial({
        provider: "twitter",
        scopes: ["dm.read", "dm.write"],
        callbackURL: "/connect",
      });

      if (linkError) {
        setError(linkError.message || "Failed to connect Twitter. Try again.");
      }
    } catch {
      setError("Failed to connect Twitter: Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDisconnectTwitter() {
    setDisconnecting(true);
    setError("");

    try {
      const { data: accounts, error: accountsError } =
        await authClient.listAccounts();

      if (accountsError) {
        throw new Error(accountsError.message);
      }

      const twitterAccount = accounts?.find(
        (account) => account.providerId === "twitter",
      );

      if (!twitterAccount) {
        throw new Error("Twitter account not found");
      }

      const { error: unlinkError } = await authClient.unlinkAccount({
        accountId: twitterAccount.id,
      });

      if (unlinkError) {
        throw new Error(unlinkError.message);
      }

      setShowDisconnected(true);

      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to disconnect Twitter",
      );
    } finally {
      setDisconnecting(false);
    }
  }

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6">
      <div className="flex items-center justify-between">
        {/* Account Info */}
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white text-xl">
            <FaXTwitter />
          </div>
          <div>
            <p className="font-medium">Twitter / X</p>
            <p className="text-sm text-muted">
              {isTwitterConnected
                ? "Your account is connected"
                : "Not connected yet"}
            </p>
          </div>
        </div>

        {/* Action */}
        <div className="flex items-center gap-3">
          {(isTwitterConnected || showDisconnected) && (
            <StatusIndicator
              isActive={isTwitterConnected}
              activeLabel="Connected"
              inactiveLabel="Disconnected"
            />
          )}

          <button
            onClick={handleConnectTwitter}
            disabled={loading || disconnecting}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium hover:bg-sky-500 transition disabled:opacity-50"
          >
            {loading
              ? "Authorizing..."
              : isTwitterConnected
                ? "Reauthorize Twitter"
                : "Connect Twitter"}
          </button>

          {isTwitterConnected && (
            <button
              onClick={handleDisconnectTwitter}
              disabled={loading || disconnecting}
              className="rounded-full px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              {disconnecting ? "Disconnecting..." : "Disconnect"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
