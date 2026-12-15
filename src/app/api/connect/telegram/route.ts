import axios from "axios";
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { Prisma } from "@/generated/prisma/client";
import { withWalletAuth } from "@/server/utils/with-auth";
import { encryptToken, decryptToken } from "@/server/utils/encryption";
import {
  getTelegramBotInfo,
  setTelegramWebhook,
  deleteTelegramWebhook,
} from "@/server/social/telegram";
import {
  generateWebhookSecret,
  hashWebhookSecret,
} from "@/server/utils/webhook-secret";

export const POST = withWalletAuth(async (req, session) => {
  try {
    const userId = session.user.id;

    // Read request body
    const body = await req.json().catch(() => null);

    const botToken =
      typeof body?.botToken === "string" ? body.botToken.trim() : "";

    // Validate token format
    if (
      !botToken ||
      botToken.length > 256 ||
      !/^\d+:[A-Za-z0-9_-]+$/.test(botToken)
    ) {
      return NextResponse.json(
        { error: "Invalid bot token format" },
        { status: 400 },
      );
    }

    // Check existing Telegram connection
    const existingBot = await prisma.telegramBot.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (existingBot) {
      return NextResponse.json(
        { error: "Telegram bot already connected" },
        { status: 409 },
      );
    }

    // Validate bot token with Telegram
    const bot = await getTelegramBotInfo(botToken);

    if (!bot.username) {
      return NextResponse.json(
        { error: "Telegram bot username not found" },
        { status: 400 },
      );
    }

    // Encrypt bot token
    const encryptedToken = encryptToken(botToken);

    // Store bot in database
    const telegramBot = await prisma.telegramBot.create({
      data: {
        userId,
        botId: String(bot.id),
        username: bot.username,
        encryptedToken,
      },
      select: {
        id: true,
        botId: true,
        username: true,
        createdAt: true,
      },
    });

    // Generate and store webhook secret
    const webhookSecret = generateWebhookSecret();
    const webhookSecretHash = hashWebhookSecret(webhookSecret);

    await prisma.telegramBot.update({
      where: { id: telegramBot.id },
      data: { webhookSecretHash },
    });

    // Register webhook with Telegram
    const baseUrl = process.env.TELEGRAM_WEBHOOK_BASE_URL || process.env.BETTER_AUTH_URL;
    const webhookUrl = `${baseUrl}/api/webhook/telegram/${telegramBot.id}`;

    await setTelegramWebhook({
      botToken,
      webhookUrl,
      secretToken: webhookSecret,
    });
    // Return safe bot information
    return NextResponse.json(
      {
        success: true,
        bot: telegramBot,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 401 || status === 404) {
        return NextResponse.json(
          { error: "Invalid Telegram bot token" },
          { status: 400 },
        );
      }

      return NextResponse.json(
        { error: "Telegram API request failed" },
        { status: 502 },
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "User or Telegram bot is already connected" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Failed to connect Telegram bot" },
      { status: 500 },
    );
  }
});

export const DELETE = withWalletAuth(async (_req, session) => {
  try {
    const userId = session.user.id;

    const bot = await prisma.telegramBot.findUnique({
      where: {
        userId,
      },
      select: { encryptedToken: true },
    });

    if (bot) {
      try {
        const botToken = decryptToken(bot.encryptedToken);
        await deleteTelegramWebhook(botToken);
      } catch {}
    }

    await prisma.telegramBot.deleteMany({
      where: { userId },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Telegram disconnected Successfully",
      },
      {
        status: 200,
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to disconnect Telegram" },
      { status: 500 },
    );
  }
});
