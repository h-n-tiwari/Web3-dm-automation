import assert from "node:assert/strict";
import {
  encryptToken,
  decryptToken,
} from "@/server/utils/encryption";

function main() {
  const token = "123456789:FAKE_TEST_TOKEN";

  const encrypted = encryptToken(token);
  const decrypted = decryptToken(encrypted);

  // Test 1: Encryption changes the original token
  assert.notEqual(encrypted, token);
  console.log("Encryption test passed");

  // Test 2: Decryption restores the original token
  assert.equal(decrypted, token);
  console.log("Decryption test passed");

  // Test 3: Random IV produces different ciphertext
  assert.notEqual(encryptToken(token), encrypted);
  console.log("Random IV test passed");

  // Test 4: Reject tampered ciphertext
  const lastChar = encrypted.at(-1);
  const tampered =
    encrypted.slice(0, -1) + (lastChar === "0" ? "1" : "0");

  assert.throws(() => decryptToken(tampered));
  console.log("Tampering protection test passed");

  console.log("All encryption tests passed!");
}

main();