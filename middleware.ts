import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { requireAdminAuth } from "@/lib/admin-auth"

/**
 * HTTP Basic Auth gate for /admin/*, /api/admin/*, and /api/db-check.
 *
 * Required env vars (set in Vercel project settings, all environments):
 *   ADMIN_USERNAME, ADMIN_PASSWORD
 *
 * Fails closed with 503 if either is unset.
 */
export function middleware(request: NextRequest) {
  const denied = requireAdminAuth(request)
  if (denied) return denied
  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/db-check"],
}
