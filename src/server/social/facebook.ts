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

type FacebookPage = {
  id: string;
  name: string;
  accesstoken: string;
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

export async function getLongLivedFacebookUserToken(
  userAccessToken: string,
): Promise<string> {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;

  if (!appId || !appSecret) {
    throw new Error("Facebook token exchange is not configured");
  }

  // Making the token exchange request
  const { data } = await axios.get<{ access_token?: string }>(
    `${GRAPH_API_BASE_URL}/oauth/access_token`,
    {
      params: {
        grant_type: "fb_exchange_token",
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: userAccessToken,
      },
      timeout: 8_000,
      maxRedirects: 0,
    },
  );

  if (typeof data?.access_token !== "string" || !data.access_token) {
    throw new Error("Invalid Facebook token response");
  }

  return data.access_token;
}

