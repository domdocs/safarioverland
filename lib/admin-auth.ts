import { NextResponse } from "next/server"

const REALM = 'Basic realm="Safari Overland Admin"'

function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder()
  const ab = enc.encode(a)
  const bb = enc.encode(b)
  const len = Math.max(ab.length, bb.length)
  let diff = ab.length ^ bb.length
  for (let i = 0; i < len; i++) {
    diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0)
  }
  return diff === 0
}

function unauthorized(): NextResponse {
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": REALM,
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}

/**
 * Verifies the HTTP Basic Auth header against ADMIN_USERNAME / ADMIN_PASSWORD.
 * Returns null when authorized, or a 401 / 503 NextResponse to return immediately.
 * Compatible with both Edge middleware and Node route handlers.
 */
export function requireAdminAuth(request: Request): NextResponse | null {
  const expectedUser = process.env.ADMIN_USERNAME
  const expectedPass = process.env.ADMIN_PASSWORD

  if (!expectedUser || !expectedPass) {
    return new NextResponse("Admin auth is not configured.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    })
  }

  const auth = request.headers.get("authorization") ?? ""
  if (!auth.startsWith("Basic ")) {
    return unauthorized()
  }

  let decoded: string
  try {
    decoded = atob(auth.slice(6))
  } catch {
    return unauthorized()
  }

  const idx = decoded.indexOf(":")
  const user = idx < 0 ? "" : decoded.slice(0, idx)
  const pass = idx < 0 ? "" : decoded.slice(idx + 1)

  if (!safeEqual(user, expectedUser) || !safeEqual(pass, expectedPass)) {
    return unauthorized()
  }

  return null
}
