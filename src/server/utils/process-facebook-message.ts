import { prisma } from "@/server/prisma";
import { decryptToken } from "@/server/utils/encryption";
import { sendFacebookDM } from "@/server/social/facebook";
import type { FacebookIncomingMessage } from "@/server/utils/facebook-webhook";

const SAFE_REPLY_WINDOW_MS = 24 * 60 * 60 * 1000 - 60_000;

// info my func. need ?
// access the incoming message ?
// am i allowd to reply to this message ?
// calculating the age of a message ?
// finding the connected Facebook page ?
// what info do i need from the database ?
// do i need every automation ?
// Claim the incoming message ?
// preventing duplicate processing ?

// find the matching automation ?automation
// no automation matches ?
// send the automated reply ?
// sending the reply fails ?
// reply successful ?

function canReply(timestamp: number): boolean {
  const age = Date.now() - timestamp;

  return age >= 0 && age < SAFE_REPLY_WINDOW_MS;
}

export async function processFacebookMessage(
  incoming: FacebookIncomingMessage,
): Promise<void> {
  const { pageId, senderId, messageId, text, timestamp } = incoming;
  if (!canReply(timestamp)) return;

  const page = await prisma.facebookPage.findUnique({
    where: { pageId },
    select: {
      encryptedToken: true,
      user: {
        select: {
          automations: {
            where: {
              platform: "facebook",
              isActive: true,
            },
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            select: {
              trigger: true,
              dmMessage: true,
            },
          },
        },
      },
    },
  });

  if (!page) return;

  const { count } = await prisma.facebookMessageReceipt.createMany({
    data: { pageId, messageId },
    skipDuplicates: true,
  });

  if (count === 0) return;

  const where = {
    pageId_messageId: { pageId, messageId },
  };

  const normalizedText = text.toLowerCase();

  const automation = page.user.automations.find(({ trigger, dmMessage }) => {
    const keyword = trigger.trim().toLowerCase();

    return (
      keyword.length > 0 &&
      normalizedText.includes(keyword) &&
      dmMessage.trim().length > 0
    );
  });

  if (!automation || !canReply(timestamp)) {
    await prisma.facebookMessageReceipt.update({
      where,
      data: { status: "SKIPPED" },
    });
    return;
  }

  try {
    await sendFacebookDM({
      pageId,
      pageAccessToken: decryptToken(page.encryptedToken),
      recipientId: senderId,
      message: automation.dmMessage,
    });
  } catch {
    await prisma.facebookMessageReceipt.update({
      where,
      data: { status: "FAILED" },
    });

    console.error("[facebook-webhook] Reply not confirmed");
    return;
  }

  await prisma.facebookMessageReceipt.update({
    where,
    data: { status: "SENT" },
  });
}
