import { NextResponse, type NextRequest } from "next/server";

/**
 * Makes the requested path visible to Server Components.
 *
 * A layout cannot otherwise know which URL it is rendering, so the dashboard
 * guard would send every signed-out visitor back to `/dashboard` after login
 * instead of the page they actually asked for. This middleware copies the
 * path into a request header that `lib/auth-guard.ts` reads, so `?next=`
 * survives deep links like `/dashboard/seller/listings`.
 *
 * Deliberately does **no** session work: Better Auth validates sessions
 * against MongoDB, which is not reachable from the edge runtime, and doing
 * auth checks here instead of in the Server Component would reintroduce the
 * exact "redirect before the session is known" bug the guards avoid.
 */
export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(
    "x-pathname",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
