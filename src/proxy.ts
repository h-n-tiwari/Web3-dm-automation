import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/server/auth";

export async function proxy(request: NextRequest) {
    const session =  await auth.api.getSession({
        headers: request.headers,
        query: { disableRefresh: true },
    });

    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/automations/:path*",
        "/connect/:path*",
        "/pricing/:path*",
        "/wallet/:path*",
    ],
};
