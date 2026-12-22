import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withWalletAuth } from "@/server/utils/with-auth";
import { encryptToken } from "@/server/utils/encryption";
import {
  FACEBOOK_CALLBACK_PATH,
  FACEBOOK_STATE_COOKIE,
  FACEBOOK_PENDING_COOKIE,
  FACEBOOK_PENDING_PATH,
  FACEBOOK_PENDING_MAX_AGE,
  getFacebookRedirectUri,
  verifyFacebookOAuthState,
  exchangeFacebookCode,
} from "@/server/utils/facebook-oauth";

function finalize(response: NextResponse, keepPending = false) {
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    maxAge: 0,
  };

  // Delete the original OAuth state cookie
  response.cookies.set(FACEBOOK_STATE_COOKIE, "", {
    ...options,
    path: FACEBOOK_CALLBACK_PATH,
  });

  // Conditionally delete the pending connection cookie
  if (!keepPending) {
    response.cookies.set(FACEBOOK_PENDING_COOKIE, "", {
      ...options,
      path: FACEBOOK_PENDING_PATH,
    });
  }

  // Security headers
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");

  return response;
}

export const GET = withWalletAuth(async (req, session) => {
  try {
    // Validating the callback origin
    const redirectUri = getFacebookRedirectUri();
    const requestUrl = new URL(req.url);

    if (requestUrl.origin !== redirectUri.origin) {
      return finalize(
        NextResponse.json(
          { error: "Invalid callback origin" },
          { status: 400 },
        ),
      );
    }

    // Extracting the query parameters
    const params = requestUrl.searchParams;
    const state = params.get("state") ?? "";
    const code = params.get("code");

    // Reading the encrypted state cookie
    const cookieStore = await cookies();

    const encryptedState = cookieStore.get(FACEBOOK_STATE_COOKIE)?.value ?? "";

    // Verifying the OAuth state
    const isValid = verifyFacebookOAuthState(
      encryptedState,
      state,
      session.user.id,
      session.session.id,
    );

    if (!isValid) {
      return finalize(
        NextResponse.json(
          { error: "Invalid on expired OAuth state" },
          { status: 403 },
        ),
      );
    }

    // Checking whether authorization succeeded
    if (params.has("error") || !code) {
      return finalize(
        NextResponse.json(
          { error: "Facebook authorization Unsuccessful" },
          { status: 400 },
        ),
      );
    }

    // Exchanging the authorization code
    const userAccessToken = await exchangeFacebookCode(code);

    // Creating the pending connection
    const pendingConnection = encryptToken(
      JSON.stringify({
        purpose: "facebook-page-selection",
        userId: session.user.id,
        sessionId: session.session.id,
        userAccessToken: userAccessToken,
        expiresAt: Date.now() + 600 * 1000,
      }),
    );

    // Checking the cookie size
    if (pendingConnection.length > 3500) {
      throw new Error("Pending connection exceeds cookie limit");
    }

    // Redirecting to Page selection
    const response = NextResponse.redirect(
      new URL("/connect?facebook=select-page", redirectUri.origin),
      303,
    );

    // Storing the pending connection cookie
    response.cookies.set(FACEBOOK_PENDING_COOKIE, pendingConnection, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: FACEBOOK_PENDING_MAX_AGE,
      path: FACEBOOK_PENDING_PATH,
    });

    return finalize(response, true);
  } catch {
    return finalize(
      NextResponse.json(
        { error: "Facebook connection failed" },
        { status: 500 },
      ),
    );
  }
});
