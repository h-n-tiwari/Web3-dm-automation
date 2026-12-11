import axios from "axios";

type SendTelegramDMParams = {
  botToken: string;
  chatId: number | string;
  message: string;
};

type TelegramBotInfo = {
  id: number;
  is_bot: boolean;
  first_name: string;
  username?: string;
};

type SetTelegramWebhookParams = {
  botToken: string;
  webhookUrl: string;
  secretToken: string;
};

type TelegramWebhookInfo = {
  url: string;
  pending_update_count: number;
  last_error_date?: number;
  last_error_message?: string;
  allowed_updates?: string[];
};

export async function sendTelegramDM({
  botToken,
  chatId,
  message,
}: SendTelegramDMParams) {
  try {
    const { data } = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: message,
      },
    );

    if (!data.ok) {
      throw new Error(data.description || "Failed to send Telegram message");
    }

    return data.result;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.description || "Failed to send Telegram message",
      );
    }

    throw error;
  }
}

export async function getTelegramBotInfo(botToken: string) {
  const { data } = await axios.get<{
    ok: boolean;
    result?: TelegramBotInfo;
  }>(`https://api.telegram.org/bot${botToken}/getMe`, {
    timeout: 10_000,
    maxRedirects: 0,
  });

  if (!data.ok || !data.result?.is_bot || !data.result.username) {
    throw new Error("Invalid Telegram bot");
  }

  return data.result;
}

export async function setTelegramWebhook({
  botToken,
  webhookUrl,
  secretToken,
}: SetTelegramWebhookParams) {
  try {
    const { data } = await axios.post<{
      ok: boolean;
      result: boolean;
    }>(
      `https://api.telegram.org/bot${botToken}/setWebhook`,
      {
        url: webhookUrl,
        secret_token: secretToken,
        allowed_updates: ["message"],
        drop_pending_updates: false,
      },
      {
        timeout: 10_000,
        maxRedirects: 0,
      },
    );

    if (!data.ok || data.result !== true) {
      throw new Error("Webhook registration failed");
    }

    return data.result;
  } catch {
    throw new Error("Failed to register Telegram webhooks");
  }
}

export async function getTelegramWebhookInfo(botToken: string) {
  try {
    const { data } = await axios.get<{
      ok: boolean;
      result: TelegramWebhookInfo;
    }>(`https://api.telegram.org/bot${botToken}/getWebhookInfo`, {
      timeout: 10_000,
      maxRedirects: 0,
    });

    if (!data.ok) {
      throw new Error("Invalid webhook response");
    }

    return data.result;
  } catch {
    throw new Error("Failed to retrieve Telegram webhook info");
  }
}

export async function deleteTelegramWebhook(botToken: string) {
  try {
    const { data } = await axios.post<{
      ok: boolean;
      result: boolean;
    }>(
      `https://api.telegram.org/bot${botToken}/deleteWebhook`,
      {
        drop_pending_updates: false,
      },
      {
        timeout: 10_000,
        maxRedirects: 0,
      },
    );

    if (!data.ok || data.result !== true) {
      throw new Error("Webhook removal failed");
    }

    return data.result;
  } catch {
    throw new Error("Failed to delete Telegram webhook");
  }
}
