import axios from "axios";
import { prisma } from "@/server/prisma";

const YOUTUBE_API = "https://www.googleapis.com/youtube/v3";

export type YoutubeChannelInfo = {
  id: string;
  title: string;
};

export type YoutubeComment = {
  commentId: string;
  text: string;
};

// Who am I? Returns the channel behind the connected Google account.

export async function getYoutubeChannelInfo(
  accessToken: string,
): Promise<YoutubeChannelInfo> {
  const res = await axios.get(`${YOUTUBE_API}/channels`, {
    params: { part: "snippet", mine: true },
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const channel = res.data.items?.[0];

  if (!channel) {
    throw new Error("No YouTube channel found for this Google account");
  }

  return { id: channel.id, title: channel.snippet.title };
}

async function listCommentsForVideos(
  accessToken: string,
  videoIds: string[],
): Promise<YoutubeComment[]> {
  const comments: YoutubeComment[] = [];

  // Cap at 5 videos to protect the daily quota (commentThreads.list ≈ 1 unit each)
  for (const videoId of videoIds.slice(0, 5)) {
    const res = await axios.get(`${YOUTUBE_API}/commentThreads`, {
      params: { part: "snippet", videoId, order: "time", maxResults: 50 },
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    for (const thread of res.data.items ?? []) {
      comments.push({
        commentId: thread.id,
        text: thread.snippet.topLevelComment.snippet.textOriginal ?? "",
      });
    }
  }

  return comments;
}

export async function listRecentYoutubeComments(
  accessToken: string,
  channelId: string,
): Promise<YoutubeComment[]> {
  try {
    const res = await axios.get(`${YOUTUBE_API}/commentThreads`, {
      params: {
        part: "snippet",
        allThreadsRelatedToChannelId: channelId,
        order: "time",
        maxResults: 50,
      },
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return (res.data.items ?? []).map((thread: any) => ({
      commentId: thread.id,
      text: thread.snippet.topLevelComment.snippet.textOriginal ?? "",
    }));
  } catch {
    const channelRes = await axios.get(`${YOUTUBE_API}/channels`, {
      params: { part: "contentDetails", id: channelId },
    });

    const uploadPlaylistId =
      channelRes.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

    if (!uploadPlaylistId) return [];

    const playlistRes = await axios.get(`${YOUTUBE_API}/playlistItems`, {
      params: {
        part: "contentDetails",
        playlistId: uploadPlaylistId,
        maxResults: 5,
      },
    });

    const videoIds = (playlistRes.data.items ?? []).map(
      (items: any) => items.contentDetails.videoId,
    );

    return listCommentsForVideos(accessToken, videoIds);
  }
}

export async function replyToYoutubeComment(
  accessToken: string,
  commentId: string,
  text: string,
): Promise<void> {
  await axios.post(
    `${YOUTUBE_API}/comments`,
    { snippet: { parentId: commentId, textOriginal: text } },
    {
      params: { part: "snippet" },
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
}

export async function refreshGoogleAccessToken(
  accountId: string,
): Promise<string | null> {
  const account = await prisma.account.findUnique({
    where: {
      providerId_accountId: { providerId: "youtube", accountId },
    },
    select: {
      id: true,
      accessToken: true,
      refreshToken: true,
      accessTokenExpiresAt: true,
    },
  });

  if (!account) return null;

  if (
    account.accessToken &&
    account.accessTokenExpiresAt &&
    account.accessTokenExpiresAt.getTime() > Date.now() + 60_000
  ) {
    return account.accessToken;
  }

  if (!account.refreshToken) return null;

  const res = await axios.post(
    "https://oauth2.googleapis.com/token",
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: account.refreshToken,
      client_id: process.env.YOUTUBE_CLIENT_ID!,
      client_secret: process.env.YOUTUBE_CLIENT_SECRET!,
    }).toString(),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
  );

  const accessToken = res.data.access_token as string;
  const expiresAt = new Date(
    Date.now() + (res.data.expires_in as number) * 1000,
  );

  await prisma.account.update({
    where: { id: account.id },
    data: { accessToken, accessTokenExpiresAt: expiresAt },
  });

  return accessToken;
}
