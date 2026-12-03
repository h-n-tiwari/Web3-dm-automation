import { cookies } from 'next/headers';
import {getRequestConfig} from 'next-intl/server';
import en from "@root/messages/en.json";
import ja from "@root/messages/ja.json";

export default getRequestConfig(async () => {
  const savedLanguage = (await cookies()).get("dm_locale")?.value;
  const locale = savedLanguage === "ja" ? "ja" : "en";

  return {
    locale,
    messages: locale === "ja" ? ja : en,
  };
});