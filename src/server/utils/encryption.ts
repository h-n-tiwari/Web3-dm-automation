import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const key = process.env.TOKEN_ENCRYPTION_KEY;

  if (!key || !/^[a-fA-F0-9]{64}$/.test(key)) {
    throw new Error("Invalid TOKEN_ENCRYPTION_KEY");
  }

  return Buffer.from(key, "hex");
}

export function encryptToken(token: string): string {
  if (!token) {
    throw new Error("Token cannot be empty");
  }

  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH);

  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

export function decryptToken(encryptedToken: string): string {
  const parts = encryptedToken.split(":");

  const [version, iv, authTag, encrypted] = parts;

  if (
    parts.length !== 4 ||
    version !== "v1" ||
    !iv ||
    !/^[a-fA-F0-9]{24}$/.test(iv) ||
    !authTag ||
    !/^[a-fA-F0-9]{32}$/.test(authTag) ||
    !encrypted ||
    !/^(?:[a-fA-F0-9]{2})+$/.test(encrypted)
  ) {
    throw new Error("Invalid encrypted token format");
  }

  const decipher = createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(iv, "hex"),
    {
      authTagLength: AUTH_TAG_LENGTH,
    },
  );

  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encrypted, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}