import { NextResponse } from "next/server";
import { withWalletAuth } from "@/server/utils/with-auth";
import {
  createFacebookAuthRequest,
  FACEBOOK_CALLBACK_PATH,
  FACEBOOK_STATE_COOKIE,
  FACEBOOK_STATE_MAX_AGE,
} from "@/server/utils/facebook-oauth";

export const GET = withWalletAuth(async (req, session) => {
  try {
    const { url, encryptedState, redirectUrl } = createFacebookAuthRequest(
      session.user.id,
      session.session.id,
    );

    // Validate the request origin
    if (new URL(req.url).origin !== redirectUrl.origin) {
      return NextResponse.json(
        { error: "Use the configured HTTPS deployment" },
        { status: 400 },
      );
    }

    // Redirecting user to the facebook
    const response = NextResponse.redirect(url, 302);

    // Setting the encrypted state cookie
    response.cookies.set(FACEBOOK_STATE_COOKIE, encryptedState, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: FACEBOOK_STATE_MAX_AGE,
      path: FACEBOOK_CALLBACK_PATH,
    });

    response.headers.set("Cache-Control", "no-store");

    return response;
  } catch {
    return NextResponse.json(
      { error: "Failed to initialize Facebook OAuth" },
      { status: 500 },
    );
  }
});
