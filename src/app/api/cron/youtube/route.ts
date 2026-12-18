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
                        }
                    }
                }
            }
        })

    }
}