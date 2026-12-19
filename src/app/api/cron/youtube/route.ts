import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import {
  listRecentYoutubeComments,
  replyToYoutubeComment,
  refreshGoogleAccessToken,
} from "@/server/social/youtube";

export const GET = async (req: Request): Promise<Response> => {
  // Guard: only Vercel cron or your external pinger can call this
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Load every connected YouTube channel that has at least one active automation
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

      // Fetch recent comments on this channel
      const comments = await listRecentYoutubeComments(
        accessToken,
        channel.channelId,
      ).catch(() => []);

      for (const comment of comments) {
        const lowerText = comment.text.toLowerCase();

        for (const automation of user.automations) {
          const lowerTrigger = automation.trigger.toLowerCase();

          // Case-insensitive trigger match
          if (!lowerText.includes(lowerTrigger)) continue;

          // Skip if already replied (dedupe)
          const alreadySeen = await prisma.youtubeSeenComment.findUnique({
            where: { commentId: comment.commentId },
          });

          if (alreadySeen) continue;

          // Reply to the comment - only mark seen if it succeeded
          const replied = await replyToYoutubeComment(
            accessToken,
            comment.commentId,
            automation.dmMessage,
          )
            .then(() => true)
            .catch(() => false);

          if (!replied) break;

          // Mark as seen — swallow unique conflicts (two cron runs overlapping)
          await prisma.youtubeSeenComment
            .create({
              data: {
                commentId: comment.commentId,
                automationId: automation.id,
              },
            })
            .catch(() => null);

          totalReplies++;

          // One automation match per comment is enough
          break;
        }
      }
    }

    return NextResponse.json({ success: true, replies: totalReplies });
  } catch (err) {
    console.error("Failed to process YouTube comment:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
