import { TwitterApi } from "twitter-api-v2";

type SendTwitterDMParams = {
  accessToken: string;
  recipientId: string;
  message: string;
};

export async function sendTwitterDM({
  accessToken,
  recipientId,
  message,
}: SendTwitterDMParams) {
  const client = new TwitterApi(accessToken);

  return await client.v2.sendDmToParticipant(recipientId, {
    text: message,
  });
}
