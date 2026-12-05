import { prisma } from "@/server/prisma";
import { sendTwitterDM } from "@/server/social/twitter";
import { TwitterApi } from "twitter-api-v2";

async function main() {
  // 1. Find Sender connected Twitter Account

  const account = await prisma.account.findFirst({
    where: {
      providerId: "twitter",
      accountId: "2126328949445918720",
    },
  });

  if (!account?.accessToken) {
    throw new Error("Twitter account or access token not found");
  }

  // 2. Check access token expiration
  if (
    account.accessTokenExpiresAt &&
    account.accessTokenExpiresAt <= new Date()
  ) {
    throw new Error("Access Token expired. Reauthorize Twitter.");
  }

  // 3. Initialize Twitter API
  const client = new TwitterApi(account.accessToken);

  // 4. Find Receiver's Twitter user ID
  const { data: recipient } = await client.v2.userByUsername("0xhappyx");

  if (!recipient?.id) {
    throw new Error("Recipient not found");
  }

  // 5. Send the DM
  const result = await sendTwitterDM({
    accessToken: account.accessToken,
    recipientId: recipient.id,
    message: "Hello! Testing Web3 DM Automation.",
  });

  console.log("DM sent successfully:", result);
}

main()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : "DM test failed");

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
