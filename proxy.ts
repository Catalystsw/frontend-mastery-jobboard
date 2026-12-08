import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE } from '@/data/session-cookie'

/**
 * The door. It runs before any page does: a request for the dashboard with no session
 * cookie is sent to /login. It only looks for the cookie. Whether the session is real is
 * still checked by verifySession(), next to the data.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next()
  return NextResponse.redirect(new URL('/login', request.url))
}

export const config = {
  matcher: '/dashboard/:path*',
}
