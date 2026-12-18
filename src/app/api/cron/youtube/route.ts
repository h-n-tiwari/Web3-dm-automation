import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import {
    listRecentYoutubeComments,
    replyToYoutubeComment,
    refreshGoogleAccessToken,
} from "@/server/social/youtube";

export const GET = async (req: Request): Promise<Response> => {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        // Load every connected YouTube Channel that has at least one active automation
        const channels = await prisma.youtubeChannel.findMany({
            include: {
                user: {
                    include: {
                        accounts: {
                            where: { providerId: "youtube" },
                            select: { accountId: true },
                        },
                        automations: {
                            where: { platform: "youtube", isActive: true },
                            select: { id: true, trigger: true, dmMessage: true },
                        },
                    },
                },
            },
        });

        let totalReplies = 0;

        for (const channel of channels) {
            const { user } = channel;

            // Skip if no active automations or no linked account
            if (!user.automations.length || !user.accounts.length) continue;
            
            const accountId = user.accounts[0].accountId;

            // Get a fresh access token (refreshes automatically if expired)
            const accessToken = await refreshGoogleAccessToken(accountId).catch(
                () => null,
            );

            if (!accessToken) continue;

        }

    }
}