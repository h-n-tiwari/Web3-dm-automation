import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);

  return x.length === y.length && timingSafeEqual(x, y);
}

// GET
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

// POST
export async function POST(req: NextRequest): Promise<Response> {
  const secret = process.env.META_APP_SECRET;

  if (!secret) {
    return new NextResponse("Webhook not configured", { status: 500 });
  }

  // Extract the signature
  const signature = req.headers.get("x-hub-signature-256");

  // Read the raw request body
  const body = Buffer.from(await req.arrayBuffer());

  // Generate own signature
  const expected =
    "sha256=" + createHmac("sha256", secret).update(body).digest("hex");

  // Compare both signatures
  if (!signature || !safeEqual(signature, expected)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Event processing will be added in the next phase.
  return new Response("EVENT_RECEIVED", { status: 200 });
}
