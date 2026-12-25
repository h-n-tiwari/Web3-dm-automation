export type FacebookIncomingMessage = {
  pageId: string;
  senderId: string;
  messageId: string;
  text: string;
  timestamp: number;
};

// How do i remove arrays ?
// What type of object am i returning ?
// What if the value isn't a valid object ?
// What is the return type of my function ?
// Can i make it shorter ? Yes, by using Ternary Operator

function asObject(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

// function recieve ?
// function return ?
// access incoming data ?
// stroing the extracted messages ?
// data we expecting ?
// access each entry ?
// get the page ID ?
// page ID is invalid ?
// pageID is invlaid ? Array
// access individual messages ?
// which properties to extract ?

// process every message ? No, want incoming text message that automation can respond to.

export function getFacebookIncomingMessages(
  payload: unknown,
): FacebookIncomingMessage[] {
  const body = asObject(payload);
  const messages:FacebookIncomingMessage[] = [];

  if (body?.object !== "page" || 
    !Array.isArray(body.entry)
  ) {
    return messages;
  }

  for (const rawEntry of body.entry) {
    const entry = asObject(rawEntry);
    const pageId = entry?.id;

    if (typeof pageId !== "string" ||
        !/^\d+$/.test(pageId) ||
        !Array.isArray(entry?.messaging)
    ) continue;

    for (const rawEvent of entry.messaging) {
        const event = asObject(rawEvent);
        const message = asObject(event?.message);

        const senderId = asObject(event?.sender)?.id;
        const recipientId = asObject(event?.recipient)?.id;
        const timestamp = event?.timestamp;
        const messageId = message?.mid;
        const text = message?.text;

        if (
            // different situations ? 
// a. automation sends a message
// b. message was deleted
// c. sender ID is invalid
// d. sender is my own page
// e. recipient is a different page
// f. message doesn't have a valid ID
// g. no text
// h. timestamp is invalid
            message?.is_echo === true ||
            message?.is_deleted === true ||
            typeof senderId !== "string" ||
            !/^\d+$/.test(senderId) ||
            senderId === pageId ||
            recipientId !== pageId ||
            typeof messageId !== "string" ||
            !messageId.trim() ||
            typeof text !== "string" ||
            !text.trim() ||
            typeof timestamp !== "number" ||
            !Number.isSafeInteger(timestamp) ||
            timestamp <= 0
        ) continue;

        messages.push({
            pageId,
            senderId,
            messageId,
            text,
            timestamp
        });
    }
  }
  return messages;
}
