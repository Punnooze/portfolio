import { NextResponse, type NextRequest } from 'next/server'

/**
 * One job: a terminal asking for `/` gets the plain-text résumé instead of a
 * React app it cannot run. Browsers never match, so nothing about the site
 * changes for anybody who has one.
 *
 * ponytail: matcher is `/` only, so this runs on exactly one path and no asset,
 * route handler or sub-page pays for it.
 */
const TERMINAL = /^(curl|wget|httpie|python-requests|lwp-request|libwww-perl)/i

export function proxy(req: NextRequest) {
  if (TERMINAL.test(req.headers.get('user-agent') ?? '')) {
    return NextResponse.rewrite(new URL('/txt', req.url))
  }
  return NextResponse.next()
}

export const config = { matcher: '/' }
