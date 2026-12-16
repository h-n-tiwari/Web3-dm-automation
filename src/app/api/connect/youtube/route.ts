import axios from "axios";
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { Prisma } from "@/generated/prisma/client";
import { withWalletAuth } from "@/server/utils/with-auth";
import {
  getYoutubeChannelInfo,
  refreshGoogleAccessToken,
} from "@/server/social/youtube";

export const POST = withWalletAuth(async (_req, session) => {
  try {
    const userId = session.user.id;

    // The YouTube OAuth token better-auth saved when the user linked it
    const account = await prisma.account.findFirst({
      where: { userId, providerId: "youtube" },
      select: { accountId: true },
    });

    if (!account) {
      return NextResponse.json(
        { error: "YouTube account not connected" },
        { status: 400 },
      );
    }

    const accessToken = await refreshGoogleAccessToken(account.accountId);

    if (!accessToken) {
      return NextResponse.json(
        { error: "YouTube authorization expired — reconnect the account" },
        { status: 401 },
      );
    }

    const channel = await getYoutubeChannelInfo(accessToken);

    const saved = await prisma.youtubeChannel.upsert({
      where: { userId },
      create: {
        userId,
        channelId: channel.id,
        title: channel.title,
      },
      update: {
        channelId: channel.id,
        title: channel.title,
      },
      select: { channelId: true, title: true },
    });

    return NextResponse.json(
      { success: true, channel: saved },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        { error: "YouTube API request failed" },
        { status: 502 },
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "YouTube channel already connected" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Failed to connect YouTube channel" },
      { status: 500 },
    );
  }
});

export const DELETE = withWalletAuth(async (_req, session) => {
  try {
    await prisma.youtubeChannel.deleteMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json(
      { success: true, message: "YouTube disconnected Successfully" },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to disconnect YouTube" },
      { status: 500 },
    );
  }
});
