import axios from "axios";

const GRAPH_API_BASE_URL = "https://graph.facebook.com/v26.0";

type SendFacebookDMParams = {
  pageId: string;
  pageAccessToken: string;
  recipientId: string;
  message: string;
};

type FacebookSendResponse = {
  recipient_id: string;
  message_id: string;
};

export async function sendFacebookDM({
  pageId,
  pageAccessToken,
  recipientId,
  message,
}: SendFacebookDMParams) {
  // Validate parameters
  if (
    !/^\d+$/.test(pageId) ||
    !/^\d+$/.test(recipientId) ||
    !pageAccessToken ||
    !message.trim()
  ) {
    throw new Error("Invalid Facebook message parameters");
  }

  try {
    const { data } = await axios.post<FacebookSendResponse>(
      `${GRAPH_API_BASE_URL}/${pageId}/messages`,
      {
        recipient: { id: recipientId },
        messaging_type: "RESPONSE",
        message: { text: message },
      },
      {
        headers: {
          Authorization: `Bearer ${pageAccessToken}`,
        },
        timeout: 10_000,
        maxRedirects: 0,
      },
    );

    // Validate API response
    if (!data?.message_id || !data?.recipient_id) {
      throw new Error("Invalid Facebook Send API response");
    }

    return data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error("Facebook Messenger API request failed");
    }

    throw err;
  }
}