"use server";

import { cookies } from "next/headers";

export async function saveLocale(locale: string) {
    if (locale !== "en" && locale !== "ja") return;

    const cookieStore = await cookies();

    cookieStore.set("dm_locale", locale, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
    });
}