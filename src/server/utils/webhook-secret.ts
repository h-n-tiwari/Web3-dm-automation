import {
  randomBytes,
  createHash,
  timingSafeEqual,
} from "node:crypto";

export function generateWebhookSecret(): string {
  return randomBytes(32).toString("hex");
}

export function hashWebhookSecret(secret: string): string {
  return createHash("sha256")
    .update(secret)
    .digest("hex");
}

export function verifyWebhookSecret(
  secret: string,
  storedHash: string,
): boolean {
  if (
    !/^[a-f0-9]{64}$/.test(secret) ||
    !/^[a-f0-9]{64}$/.test(storedHash)
  ) {
    return false;
  }

  const incomingHash = hashWebhookSecret(secret);

  return timingSafeEqual(
    Buffer.from(incomingHash, "hex"),
    Buffer.from(storedHash, "hex"),
  );
}
