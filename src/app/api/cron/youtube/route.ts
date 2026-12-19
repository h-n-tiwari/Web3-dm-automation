
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import {
  listRecentYoutubeComments,
  replyToYoutubeComment,
  refreshGoogleAccessToken,
} from "@/server/social/youtube";

export const GET = async (req: Request): Promise<Response> => {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Load every connected YouTube channel with active automations.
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

      // Skip channels without active automations or linked accounts.
      if (!user.automations.length || !user.accounts.length) continue;

      const accountId = user.accounts[0].accountId;

      // Refresh the Google access token.
      const accessToken = await refreshGoogleAccessToken(accountId).catch(
        () => null,
      );

      if (!accessToken) continue;

      // Fetch recent comments.
      const comments = await listRecentYoutubeComments(
        accessToken,
        channel.channelId,
      ).catch(() => []);

      for (const comment of comments) {
        const lowerText = comment.text.toLowerCase();

        for (const automation of user.automations) {
          const lowerTrigger = automation.trigger.toLowerCase();

          // Check for a case-insensitive trigger match.
          if (!lowerText.includes(lowerTrigger)) continue;

          // Skip comments that have already been processed.
          const alreadySeen = await prisma.youtubeSeenComment.findUnique({
            where: { commentId: comment.commentId },
          });

          if (alreadySeen) break;

          try {
            // Reply to the YouTube comment.
            await replyToYoutubeComment(
              accessToken,
              comment.commentId,
              automation.dmMessage,
            );

            // Mark the comment as seen only after a successful reply.
            await prisma.youtubeSeenComment.create({
              data: {
                commentId: comment.commentId,
                automationId: automation.id,
              },
            });

            totalReplies++;

          } catch (error) {
            console.error(
              `Failed to process YouTube comment ${comment.commentId}:`,
              error instanceof Error ? error.message : "Unknown error",
            );

            // Continue processing other comments.
          }

          // One matching automation per comment is enough.
          break;
        }
      }
    }

    return NextResponse.json({
      success: true,
      replies: totalReplies,
    });
  } catch (error) {
    console.error(
      "YouTube cron error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
