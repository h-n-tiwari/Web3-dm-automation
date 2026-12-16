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

