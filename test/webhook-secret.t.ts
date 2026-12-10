import assert from "node:assert/strict";
import {
  generateWebhookSecret,
  hashWebhookSecret,
  verifyWebhookSecret,
} from "@/server/utils/webhook-secret";

const secret = generateWebhookSecret();
const hash = hashWebhookSecret(secret);

// Valid secret
assert.equal(verifyWebhookSecret(secret, hash), true);
console.log("Valid secret test passed");

// Invalid secret
assert.equal(
  verifyWebhookSecret(generateWebhookSecret(), hash),
  false,
);
console.log("Invalid secret test passed");

// Empty secret
assert.equal(verifyWebhookSecret("", hash), false);
console.log("Empty secret test passed");

// Malformed hash
assert.equal(verifyWebhookSecret(secret, "invalid"), false);
console.log("Invalid hash test passed");

console.log("All webhook security tests passed!");