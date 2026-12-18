"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import StatusIndicator from "@/components/status-indicator";
import { authClient } from "@/lib/auth-client";
import { FaYoutube } from "react-icons/fa";

export default function ConnectYoutube({
  youtubeChannel,
}: {
  youtubeChannel: {
    title: string;
  } | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [showDisconnected, setShowDisconnected] = useState<boolean>(false);

  const isYoutubeConnected = !!youtubeChannel;

  useEffect(() => {
    if (!showDisconnected) return;

    const timer = setTimeout(() => {
      setShowDisconnected(false);
    }, 60_000);
    return () => clearTimeout(timer);
  }, [showDisconnected]);

  async function handleSaveChannel() {
    setLoading(true);
    setError("");

    try {
      await axios.post("/api/connect/youtube");

      router.replace("/connect");
      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ error?: string }>(err)) {
        setError(err.response?.data?.error || "Failed to connect YouTube");
      } else {
        setError("Failed to connect YouTube");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (searchParams.get("yt") !== "done") return;
    if (isYoutubeConnected) return;

    void handleSaveChannel();
  }, [searchParams]);

  async function handleConnectYoutube() {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await authClient.linkSocial({
        provider: "youtube",
        callbackURL: "/connect?yt=done",
      });

      if (error) {
        setError(error.message || "Failed to start YouTube connection");
        setLoading(false);
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Failed to start YouTube connection");
      setLoading(false);
    }
  }

  async function handleDisconnectYoutube() {
    setLoading(true);
    setError("");

    try {
      await axios.delete("/api/connect/youtube");

      setShowDisconnected(true);

      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ error?: string }>(err)) {
        setError(err.response?.data?.error || "Failed to disconnect YouTube");
      } else {
        setError("Failed to disconnect YouTube");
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
          <div className="flex size-10 items-center justify-center rounded-full bg-red-600 text-white text-xl">
            <FaYoutube />
          </div>

          <div>
            <p className="font-medium">YouTube</p>

            <p className="text-sm text-muted">
              {youtubeChannel ? youtubeChannel.title : "Not connected yet"}
            </p>
          </div>
        </div>

        {/* Action */}
        <div className="flex items-center gap-3">
          {isYoutubeConnected ? (
            <>
              <StatusIndicator isActive={true} activeLabel="Connected" />
              <button
                type="button"
                onClick={handleDisconnectYoutube}
                disabled={loading}
                className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                {loading ? "Disconnecting..." : "Disconnect"}
              </button>
            </>
          ) : (
            <>
              {showDisconnected && (
                <StatusIndicator isActive={true} inactiveLabel="Disconnected" />
              )}

              <button
                type="button"
                onClick={handleConnectYoutube}
                disabled={loading}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500 disabled:opacity-50"
              >
                {loading ? "Connecting..." : "Connect YouTube"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
