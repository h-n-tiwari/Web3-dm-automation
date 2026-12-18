"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StatusIndicator from "@/components/status-indicator";
import { FaTelegram } from "react-icons/fa6";

export default function ConnectTelegram({
  telegramBot,
}: {
  telegramBot: {
    username: string;
  } | null;
}) {
  const router = useRouter();

  const [showForm, setShowForm] = useState<boolean>(false);
  const [botToken, setBotToken] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [showDisconnected, setShowDisconnected] = useState<boolean>(false);

  const isTelegramConnected = !!telegramBot;

  useEffect(() => {
    if (!showDisconnected) return;

    const timer = setTimeout(() => {
      setShowDisconnected(false);
    }, 60_000);

    return () => clearTimeout(timer);
  }, [showDisconnected]);

  async function handleConnectTelegram(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axios.post("/api/connect/telegram", {
        botToken: botToken.trim(),
      });

      setBotToken("");
      setShowForm(false);
      setShowDisconnected(false);

      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ error?: string }>(err)) {
        setError(err.response?.data?.error || "Failed to connect Telegram");
      } else {
        setError("Failed to connect Telegram");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDisconnectTelegram() {
    setLoading(true);
    setError("");

    try {
      await axios.delete("/api/connect/telegram");

      setBotToken("");
      setShowForm(false);
      setShowDisconnected(true);

      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ error?: string }>(err)) {
        setError(err.response?.data?.error || "Failed to disconnect Telegram");
      } else {
        setError("Failed to disconnect Telegram");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6">
      <div className="flex items-center justify-between">
        {/* Account Info */}
        <div className="flex items-center gap-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-sky-500 text-white text-xl">
            <FaTelegram />
          </div>

          <div>
            <p className="font-medium">Telegram</p>

            <p className="text-sm text-muted">
              {telegramBot ? `@${telegramBot.username}` : "Not connected yet"}
            </p>
          </div>
        </div>

        {/* Action */}
        <div className="flex items-center gap-3">
          {isTelegramConnected ? (
            <>
              <StatusIndicator isActive={true} activeLabel="Connected" />
              <button
                type="button"
                onClick={handleDisconnectTelegram}
                disabled={loading}
                className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                {loading ? "Disconnecting..." : "Disconnect"}
              </button>
            </>
          ) : (
            <>
              {showDisconnected && (
                <StatusIndicator
                  isActive={false}
                  inactiveLabel="Disconnected"
                />
              )}
              <button
                onClick={() => setShowForm(!showForm)}
                disabled={loading}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500 disabled:opacity-50"
              >
                {showForm ? "Cancel" : "Connect Telegram"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Connection Form */}
      {showForm && !isTelegramConnected && (
        <form
          onSubmit={handleConnectTelegram}
          className="mt-6 flex flex-col gap-3"
        >
          <input
            type="password"
            placeholder="Enter your Telegram bot token"
            value={botToken}
            onChange={(e) => setBotToken(e.target.value)}
            autoComplete="off"
            maxLength={256}
            disabled={loading}
            required
            className="rounded-lg border border-card-border bg-background px-4 py-2 text-sm"
          />

          <p className="text-xs text-muted">
            Create a bot using @BotFather and enter your bot token.
          </p>

          <button
            type="submit"
            disabled={loading || !botToken.trim()}
            className="self-start rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500 disabled:opacity-50"
          >
            {loading ? "Connecting..." : "Connect Bot"}
          </button>
        </form>
      )}

      {/* Error */}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
