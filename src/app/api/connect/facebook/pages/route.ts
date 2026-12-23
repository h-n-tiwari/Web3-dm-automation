import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/prisma";
import {
  getFacebookPages,
  getLongLivedFacebookUserToken,
} from "@/server/social/facebook";
import { decryptToken, encryptToken } from "@/server/utils/encryption";
import {
  FACEBOOK_PENDING_COOKIE,
  FACEBOOK_PENDING_PATH,
  getFacebookRedirectUri,
} from "@/server/utils/facebook-oauth";
import { withWalletAuth } from "@/server/utils/with-auth";

type PendingFacebookConnection = {
  purpose: string;
  userId: string;
  sessionId: string;
  userAccessToken: string;
  expiresAt: number;
};

async function getPendingToken(userId: string, sessionId: string) {
  // Retrieve the cookie
  const cookie = (await cookies()).get(FACEBOOK_PENDING_COOKIE)?.value;

  if (!cookie) return null;

  try {
    // Decrypt and parse the cookie
    const pending = JSON.parse(
      decryptToken(cookie),
    ) as PendingFacebookConnection | null;

    // Validate the decrypted object
    if (
      pending?.purpose !== "facebook-page-selection" ||
      pending.userId !== userId ||
      pending.sessionId !== sessionId ||
      !Number.isSafeInteger(pending.expiresAt) ||
      pending.expiresAt <= Date.now() ||
      typeof pending.userAccessToken !== "string" ||
      !pending.userAccessToken
    ) {
      return null;
    }

    return pending.userAccessToken;
  } catch {
    return null;
  }
}

// JSON() helper
function json(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export const GET = withWalletAuth(async (_req, session) => {
  // Retrieve the pending token
  const token = await getPendingToken(session.user.id, session.session.id);

  if (!token) {
    return json({ error: "Start Facebook authorization again" }, 409);
  }

  try {
    // Retrieve the facebook page
    const pages = await getFacebookPages(token);
    return json({
      pages: pages.map(({ id, name }) => ({ id, name })),
    });
  } catch {
    return json({ error: "Could not retrieve Facebook Pages" }, 502);
  }
});

export const POST = withWalletAuth(async (req, session) => {
  // Validate the request origin
  if (req.headers.get("origin") !== getFacebookRedirectUri().origin) {
    return json({ error: "Invalid request origin" }, 403);
  }

  // Extract the selected Page ID
  const body = await req.json().catch(() => null);
  const pageId = body?.pageId;

  if (typeof pageId !== "string" || !/^\d+$/.test(pageId)) {
    return json({ error: "A valid Page ID is required" }, 400);
  }

  // Rename a destructured property
  const { id: userId } = session.user;
  const token = await getPendingToken(userId, session.session.id);
  if (!token) return json({ error: "Start Facebook authorization again" }, 409);

  let pages: Awaited<ReturnType<typeof getFacebookPages>>;
  try {
    const longLivedToken = await getLongLivedFacebookUserToken(token);
    pages = await getFacebookPages(longLivedToken);
  } catch {
    return json({ error: "Could not retrieve a Facebook Page token" }, 502);
  }

  const page = pages.find(({ id }) => id === pageId);
  if (!page) return json({ error: "This Page is unavailable" }, 403);

  try {
    const savedPage = await prisma.facebookPage.create({
      data: {
        userId,
        pageId: page.id,
        name: page.name,
        encryptedToken: encryptToken(page.accessToken),
      },
      select: { pageId: true, name: true },
    });

    const response = json({ page: savedPage }, 201);
    response.cookies.set(FACEBOOK_PENDING_COOKIE, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 0,
      path: FACEBOOK_PENDING_PATH,
    });

    return response;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return json({ error: "A Facebook Page connection already exists" }, 409);
    }

    return json({ error: "Could not save the Facebook Page" }, 500);
  }
});
