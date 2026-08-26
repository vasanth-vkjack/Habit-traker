import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/habits", "/analytics", "/settings"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  // Presence check only — the backend still verifies the JWT on every request.
  // If the access token has expired, apiClient's refresh interceptor handles it client-side;
  // this just keeps signed-out users from ever rendering a protected page.
  const hasSession = req.cookies.has("accessToken") || req.cookies.has("refreshToken");
  if (!hasSession) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/habits/:path*", "/analytics/:path*", "/settings/:path*"],
};
