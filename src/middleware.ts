import { NextResponse } from "next/server";
import type { NextRequest } from "next/server"
import { JWTExtended } from "./types/Auth";
import { getToken } from "next-auth/jwt";
import environment from "./config/environment";
import { isAccessTokenExpired } from "./utils/auth-errors";
import { ADMIN_HOME_PATH, homeForRole } from "./utils/redirect";

const MEMBER_ONLY = ["/checkout", "/payment-status", "/tickets", "/rewards", "/wishlist", "/profile", "/notifications"];

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

export async function middleware(request:NextRequest) {
    const token: JWTExtended | null = await getToken({
        req: request,
        secret: environment.AUTH_SECRET
    })

    // Role dibaca dari sesi (disalin saat login). Ini hanya untuk navigasi; backend tetap
    // menolak dengan 401/403 bila role atau status akun sudah berubah.
    const user = token?.user && !isAccessTokenExpired(token.user.accessTokenExpires) ? token.user : undefined;

    const { pathname, search, searchParams } = request.nextUrl;
    const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));
    const redirectToLogin = () => {
        const url = new URL("/auth/login", request.url);
        url.searchParams.set("callbackUrl", pathname + search);
        return NextResponse.redirect(url);
    };

    if (pathname === "/" || pathname === "/auth/login" || pathname === "/auth/register") {
        if (user) return redirectTo(homeForRole(user.role, searchParams.get("callbackUrl")));
        return NextResponse.next();
    }

    if (isUnder(pathname, "/admin")) {
        if (!user) return redirectToLogin();
        // Member di URL admin: halaman 403 (bukan diam-diam dialihkan).
        if (user.role !== "admin") return NextResponse.rewrite(new URL("/403", request.url), { status: 403 });
        if (pathname === "/admin") return redirectTo(ADMIN_HOME_PATH);
        return NextResponse.next();
    }

    if (MEMBER_ONLY.some((base) => isUnder(pathname, base))) {
        if (!user) return redirectToLogin();
        if (user.role === "admin") return redirectTo(ADMIN_HOME_PATH);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/auth/login",
        "/auth/register",
        "/admin/:path*",
        "/checkout/:path*",
        "/payment-status/:path*",
        "/tickets/:path*",
        "/rewards/:path*",
        "/wishlist/:path*",
        "/profile/:path*",
        "/notifications/:path*",
    ],
}
