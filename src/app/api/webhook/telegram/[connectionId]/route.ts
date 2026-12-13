import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { verifyWebhookSecret } from "@/server/utils/webhook-secret";
import { success } from "better-auth";
import { decryptToken } from "@/server/utils/encryption";
import { sendTelegramDM } from "@/server/social/telegram";

export async function POST(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ connectionId: string }>;
  },
) {
  try {
    console.log("Webhook request received");

    // Extract connection ID
    const { connectionId } = await params;
    console.log("Connection ID:", connectionId);

    // Extract Telegram webhook secret
    const secret = req.headers.get("X-Telegram-Bot-Api-Secret-Token");

    console.log("Secret present:", !!secret);

    if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find Telegram bot connection
    const telegramBot = await prisma.telegramBot.findUnique({
      where: {
        id: connectionId,
      },
      select: {
        id: true,
        webhookSecretHash: true,
      },
    });

    // Verify webhook secret
    if (
      !telegramBot?.webhookSecretHash ||
      !verifyWebhookSecret(secret, telegramBot.webhookSecretHash)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Read incoming Telegram update
    const update = await req.json().catch(() => null);

    if (!update || !Number.isSafeInteger(update.update_id)) {
      return NextResponse.json(
        { error: "Invalid Telegram update" },
        { status: 400 },
      );
    }

    // Extract message text and sender chat ID
    const message = update.message;

    if (!message?.text || !message?.chat?.id) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const messageText: string = message.text;
    const chatId: number = message.chat.id;

    // Find all active automations for this bot's owner
    const fullBot = await prisma.telegramBot.findUnique({
      where: { id: connectionId },
      select: {
        encryptedToken: true,
        user: {
          select: {
            automations: {
              where: {
                platform: "telegram",
                isActive: true,
              },
            },
          },
        },
      },
    });

    if (!fullBot) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const botToken = decryptToken(fullBot.encryptedToken);

    for (const automation of fullBot.user.automations) {
      const matches = messageText
        .toLowerCase()
        .includes(automation.trigger.toLowerCase());
      if (!matches) continue;
      await sendTelegramDM({
        botToken,
        chatId,
        message: automation.dmMessage,
      });
    }
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: unknown) {
    console.error(
      "Telegram webhook error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
