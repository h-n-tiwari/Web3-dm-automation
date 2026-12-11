import axios from "axios";
import assert from "node:assert/strict";

async function main() {
  const url =
    "http://localhost:3000/api/webhook/telegram/test-id";

  // Test 1: Missing secret
  const response1 = await axios.post(
    url,
    { update_id: 12345 },
    {
      validateStatus: () => true,
    },
  );

  console.log("Response status:", response1.status);
console.log("Response data:", response1.data);

  assert.equal(response1.status, 401);
  console.log("Missing secret test passed");

  // Test 2: Invalid secret
  const response2 = await axios.post(
    url,
    { update_id: 12345 },
    {
      headers: {
        "X-Telegram-Bot-Api-Secret-Token": "invalid-secret",
      },
      validateStatus: () => true,
    },
  );

  assert.equal(response2.status, 401);
  console.log("Invalid secret test passed");

  // Test 3: Nonexistent connection
  const response3 = await axios.post(
    url,
    { update_id: 12345 },
    {
      headers: {
        "X-Telegram-Bot-Api-Secret-Token": "a".repeat(64),
      },
      validateStatus: () => true,
    },
  );

  assert.equal(response3.status, 401);
  console.log("Nonexistent connection test passed");

  console.log("All webhook rejection tests passed!");
}

main();