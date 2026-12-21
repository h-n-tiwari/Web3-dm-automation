import axios from "axios";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { encryptToken, decryptToken } from "@/server/utils/encryption";

export const FACEBOOK_CALLBACK_PATH = "/api/connect/facebook/callback";

export const FACEBOOK_STATE_COOKIE = "facebook_oauth_state";

export const FACEBOOK_STATE_MAX_AGE = 600;

export const FACEBOOK_PENDING_COOKIE = "facebook_pending_connection";

export const FACEBOOK_PENDING_PATH = "/api/connect/facebook";

export const FACEBOOK_PENDING_MAX_AGE = 600;

type FacebookOAuthState = {
  purpose: string;
  state: string;
  userId: string;
  sessionId: string;
  expiresAt: number;
};

export function getFacebookRedirectUri(): URL {
  const baseUrl = process.env.BETTER_AUTH_URL;

  if (!baseUrl) {
    throw new Error("BETTER_AUTH_URL is not configured");
  }

  const redirectUrl = new URL(FACEBOOK_CALLBACK_PATH, baseUrl);

  // Enforce HTTPS
  if (redirectUrl.protocol !== "https:") {
    throw new Error("Facebook OAuth requires the HTTPS deployment");
  }

  return redirectUrl;
}

export function createFacebookAuthRequest(userId: string, sessionId: string) {
  const appId = process.env.META_APP_ID;
  const configId = process.env.META_FACEBOOK_CONFIG_ID;

  if (!appId || !configId) {
    throw new Error("Facebook OAuth is not configured");
  }

  const redirectUrl = getFacebookRedirectUri();

  // Generate the OAuth state
  const state = randomBytes(32).toString("hex");

  // Encrypting the OAuth state
  const encryptedState = encryptToken(
    JSON.stringify({
      purpose: "facebook-oauth",
      state,
      userId,
      sessionId,
      expiresAt: Date.now() + FACEBOOK_STATE_MAX_AGE * 1000,
    }),
  );

  // Created the facebook authorization URL
  const url = new URL("https://www.facebook.com/v26.0/dialog/oauth");

  // Adding query parameters
  url.searchParams.set("client_id", appId);
  url.searchParams.set("config_id", configId);
  url.searchParams.set("redirect_uri", redirectUrl.toString());
  url.searchParams.set("response_type", "code");
  url.searchParams.set("override_default_response_type", "true");
  url.searchParams.set("state", state);

  return { url, encryptedState, redirectUrl };
}

export function verifyFacebookOAuthState(
  encryptedState: string,
  receivedState: string,
  userId: string,
  sessionId: string,
): boolean {
  if (!encryptedState || !/^[a-f0-9]{64}$/.test(receivedState)) {
    return false;
  }

  try {
    // Decrypt the saved state
    const saved = JSON.parse(
      decryptToken(encryptedState),
    ) as FacebookOAuthState;

    // Validating the decrypted state
    if (
      saved.purpose !== "facebook-oauth" ||
      typeof saved.state !== "string" ||
      !/^[a-f0-9]{64}$/.test(saved.state) ||
      saved.userId !== userId ||
      saved.sessionId !== sessionId ||
      !Number.isSafeInteger(saved.expiresAt) ||
      saved.expiresAt <= Date.now()
    ) {
      return false;
    }

    // Securely comparing both states
    return timingSafeEqual(
      Buffer.from(saved.state, "hex"),
      Buffer.from(receivedState, "hex"),
    );
  } catch {
    return false;
  }
}

export async function exchangeFacebookCode(code: string): Promise<string> {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;

  if (!appId || !appSecret || !code) {
    throw new Error("Facebook token exchange is not configured");
  }

  try {
    // Making the access token request
    const { data } = await axios.post<{
      access_token?: string;
    }>(
      "https://graph.facebook.com/v26.0/oauth/access_token",
      new URLSearchParams({
        grant_type: "authorization_code",
        client_id: appId,
        client_secret: appSecret,
        redirect_uri: getFacebookRedirectUri().toString(),
        code,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        timeout: 10_000,
        maxRedirects: 0,
      },
    );
    if (typeof data?.access_token !== "string" || !data.access_token) {
      throw new Error("Invalid Facebook token response");
    }
    return data.access_token;
  } catch {
    throw new Error("Facebook authorization code exchange failed");
  }
}
