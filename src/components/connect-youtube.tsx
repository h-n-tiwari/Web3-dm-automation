"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import StatusIndicator from "@/components/status-indicator";
import { authClient } from "@/lib/auth-client";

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
}
