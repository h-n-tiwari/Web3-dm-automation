import axios from "axios";
import assert from "node:assert/strict";
import { prisma } from "@/server/prisma";
import {
  generateWebhookSecret,
  hashWebhookSecret,
} from "@/server/utils/webhook-secret";

async function main() {
  const connectionId =
    process.env.TEST_TELEGRAM_CONNECTION_ID;

  if (!connectionId) {
    throw new Error("Missing TEST_TELEGRAM_CONNECTION_ID");
  }

  const secret = generateWebhookSecret();
  const secretHash = hashWebhookSecret(secret);

  const url =
    `http://localhost:3000/api/webhook/telegram/${connectionId}`;

  // Store temporary secret only if no secret already exists
  const result = await prisma.telegramBot.updateMany({
    where: {
      id: connectionId,
      webhookSecretHash: null,
    },
    data: {
      webhookSecretHash: secretHash,
    },
  });

  if (result.count !== 1) {
    throw new Error(
      "Test connection not found or already has a webhook secret",
    );
  }

  try {
    // Test 1: Incorrect secret with valid format
    const response1 = await axios.post(
      url,
      { update_id: 12345 },
      {
        headers: {
          "X-Telegram-Bot-Api-Secret-Token":
            generateWebhookSecret(),
        },
        validateStatus: () => true,
      },
    );

    assert.equal(response1.status, 401);
    console.log("Incorrect secret test passed");

    // Test 2: Correct secret but invalid update
    const response2 = await axios.post(
      url,
      { update_id: "invalid" },
      {
        headers: {
          "X-Telegram-Bot-Api-Secret-Token": secret,
        },
        validateStatus: () => true,
      },
    );

    assert.equal(response2.status, 400);
    console.log("Invalid update test passed");

    // Test 3: Correct secret and valid update
    const response3 = await axios.post(
      url,
      { update_id: 12345 },
      {
        headers: {
          "X-Telegram-Bot-Api-Secret-Token": secret,
        },
        validateStatus: () => true,
      },
    );

    assert.equal(response3.status, 200);
    assert.equal(response3.data.success, true);

    console.log("Authenticated webhook test passed");

    console.log("All authenticated webhook tests passed!");
  } finally {
    // Remove only the secret created by this test
    await prisma.telegramBot.updateMany({
      where: {
        id: connectionId,
        webhookSecretHash: secretHash,
      },
      data: {
        webhookSecretHash: null,
      },
    });

    console.log("Temporary webhook secret cleaned up");
  }
}

main()
  .catch((error: unknown) => {
    console.error(
      error instanceof Error
        ? error.message
        : "Unknown test error",
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });