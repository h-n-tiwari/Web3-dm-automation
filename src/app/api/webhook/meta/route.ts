import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getFacebookIncomingMessages } from "@/server/utils/facebook-webhook";
import { processFacebookMessage } from "@/server/utils/process-facebook-message";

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

  // converting the raw data ?
  // incoming JSON is invalid ?
  // declaring payload outside the try block ?
  // extracting the incoming messages ?
  // process every message ?
  // telling Facebook that i received the event ?
  // something goes wrong during processing ?

  let payload: unknown;

  try {
    payload = JSON.parse(body.toString("utf-8"));
  } catch {
    return new NextResponse("Invalid JSON", {
      status: 400,
    });
  }

  try {
    const messages = getFacebookIncomingMessages(payload);

    for (const message of messages) {
      await processFacebookMessage(message);
    }

    return new Response("EVENT_RECEIVED", { status: 200 });
  } catch {
    console.error("[meta-webhook] Processing failed");

    return new NextResponse("Internal server Error", {
      status: 500,
    });
  }
}
