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

    const isYoutbeConnected = !!youtubeChannel;

    useEffect(() => {
        if (!showDisconnected) return;

        const timer = setTimeout(() => {
            setShowDisconnected(false);
        }, 60_000);
        return () => clearTimeout(timer);
    }, [showDisconnected]);

}