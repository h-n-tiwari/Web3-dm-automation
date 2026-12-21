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
