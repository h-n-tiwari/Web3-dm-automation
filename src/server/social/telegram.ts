import axios from "axios";

type SendTelegramDMParams = {
  botToken: string;
  chatId: number | string;
  message: string;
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
      throw new Error(
        data.description || "Failed to send Telegram message",
      );
    }

    return data.result;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.description ||
          "Failed to send Telegram message",
      );
    }

    throw error;
  }
}
