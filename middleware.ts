import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIES = ["better-auth.session_token", "__Secure-better-auth.session_token"];

/**
 * A quick first check that sends signed-out visitors to the login page. It only looks
 * for a cookie: the (app) layout and every API route verify the session properly.
 */
export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname + req.nextUrl.search;
  if (!SESSION_COOKIES.some((name) => req.cookies.has(name))) {
    return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(path)}`, req.url));
  }
  const headers = new Headers(req.headers);
  headers.set("x-path", path);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/prep/:path*", "/ide/:path*", "/questions/:path*", "/editor"] };
