/**
 * Role-based route protection middleware.
 *
 * Guards all `/` routes under `(dashboard)` and redirects unauthenticated
 * users to `/login`. Also enforces role-prefix conventions:
 *   - `/admin/*`  → only SUPER_ADMIN / ADMIN
 *   - `/teacher/*` → only TEACHER
 *   - `/student/*` → only STUDENT
 */

import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

// Public paths that should never be blocked
const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/api/auth",
  "/_next",
  "/favicon.ico",
];

// Role prefixes → allowed roles mapping
const ROLE_PREFIXES: Record<string, string[]> = {
  "/admin": ["SUPER_ADMIN", "ADMIN"],
  "/teacher": ["TEACHER"],
  "/student": ["STUDENT"],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1️⃣  Let public / API paths through
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // 2️⃣  Verify JWT session
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3️⃣  Role-based access check
  for (const [prefix, allowedRoles] of Object.entries(ROLE_PREFIXES)) {
    if (pathname.startsWith(prefix)) {
      const hasAccess = allowedRoles.includes(token.role as string);
      if (!hasAccess) {
        // Redirect to their own dashboard instead of 403 page
        const fallback = getDashboardUrl(token.role as string);
        return NextResponse.redirect(new URL(fallback, request.url));
      }
    }
  }

  return NextResponse.next();
}

/** Map a raw role string to its default dashboard route */
function getDashboardUrl(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin/analytics";
    case "ADMIN":
      return "/admin/analytics";
    case "TEACHER":
      return "/teacher/attendance";
    case "STUDENT":
      return "/student/profile";
    default:
      return "/login";
  }
}

// Only run middleware on relevant paths
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public/).*)"],
};
