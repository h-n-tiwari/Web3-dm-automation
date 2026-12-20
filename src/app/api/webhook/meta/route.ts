import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);

  return x.length === y.length && timingSafeEqual(x, y);
}

export async function GET(req: NextRequest): Promise<Response> {
  const token = process.env.META_VERIFY_TOKEN;

  if (!token) {
    return new NextResponse("Webhook not configured", { status: 500 });
  }

  // Extract Query Parameters
  const params = new URL(req.url).searchParams;
  const mode = params.get("hub.mode");
  const supplied = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");

  // Validate the request
  if (
    mode !== "subscribe" ||
    !supplied ||
    !challenge ||
    !safeEqual(supplied, token)
  ) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  return new NextResponse(challenge, { status: 200 });
}
