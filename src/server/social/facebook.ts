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
  accessToken: string;
};

type MetaPagesResponse = {
  data: {
    id: string;
    name: string;
    access_token?: string;
  }[];
  paging?: {
    next?: string;
    cursors?: { after?: string };
  };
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
      const metaError = err.response?.data as
        { error?: { code?: number; error_subcode?: number } } | undefined;

      console.error("[facebook-send] Meta request failed", {
        status: err.response?.status,
        code: metaError?.error?.code,
        subcode: metaError?.error?.error_subcode,
      });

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

export async function getFacebookPages(
  userAccessToken: string,
): Promise<FacebookPage[]> {
  const pages = new Map<string, FacebookPage>();
  const visitedCursors = new Set<string>();
  const signal = AbortSignal.timeout(12_000);

  let after: string | undefined;

  do {
    const { data } = await axios.get<MetaPagesResponse>(
      `${GRAPH_API_BASE_URL}/me/accounts`,
      {
        params: { fields: "id,name,access_token", limit: 100, after },
        headers: { Authorization: `Bearer ${userAccessToken}` },
        signal,
        maxRedirects: 0,
      },
    );

    // Validating the response
    if (!Array.isArray(data?.data)) {
      throw new Error("Invalid Facebook Pages response");
    }

    // Iterating through Facebook Pages
    for (const page of data.data) {
      if (
        typeof page.id === "string" &&
        /^\d+$/.test(page.id) &&
        typeof page.name === "string" &&
        page.name &&
        typeof page.access_token === "string" &&
        page.access_token
      ) {
        // Storing valid Pages
        pages.set(page.id, {
          id: page.id,
          name: page.name,
          accessToken: page.access_token,
        });
      }
    }

    after = data.paging?.next ? data.paging.cursors?.after : undefined;

    if (data.paging?.next && (!after || visitedCursors.has(after))) {
      throw new Error("Invalid Facebook Pages pagination");
    }

    if (after) visitedCursors.add(after);
  } while (after);

  return [...pages.values()];
}
