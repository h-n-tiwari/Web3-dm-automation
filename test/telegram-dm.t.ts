import { sendTelegramDM } from "@/server/social/telegram";

async function getBotInfo() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    throw new Error("Telegram bot token not found");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${token}/getMe`
  );

  const data = await response.json();

  console.log(data);

  if (!response.ok || !data.ok) {
    throw new Error(data.description || "Telegram API request failed");
  }
}

async function getUpdates() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    throw new Error("Telegram bot token not found");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${token}/getUpdates?timeout=30`
  );

  const data = await response.json();

  console.log(JSON.stringify(data, null, 2));

  if (!response.ok || !data.ok) {
    throw new Error(data.description || "Telegram API request failed");
  }
}

// async function sendMessage() {
//   const token = process.env.TELEGRAM_BOT_TOKEN;

//   if (!token) {
//     throw new Error("Telegram bot token not found");
//   }

//   const response = await fetch(
//     `https://api.telegram.org/bot${token}/sendMessage`,
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         chat_id: 1028224395,
//         text: "Hello! Testing Web3 DM Automation.",
//       }),
//     },
//   );

//   const data = await response.json();

//   if (!response.ok || !data.ok) {
//     throw new Error(data.description || "Failed to send message");
//   }

//   console.log("Message sent successfully!");
//   console.log(JSON.stringify(data, null, 2));
// }

// After telegrma.ts

async function sendMessage() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    throw new Error("Telegram bot token not found");
  }

  const result = await sendTelegramDM({
    botToken: token,
    chatId: 1028224395,
    message: "Hello! Testing reusable Telegram service.",
  });

  console.log("Message sent successfully!");
  console.log(JSON.stringify(result, null, 2));
}

async function main() {
  // await getBotInfo();
  // await getUpdates();
  await sendMessage();
}

main().catch((err: unknown) => {
  console.error(
    err instanceof Error ? err.message : "Telegram test failed",
  );

  process.exitCode = 1;
});
