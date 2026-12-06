import createMiddleware from "next-intl/middleware"
import { NextResponse, type NextRequest } from "next/server"
import { routing } from "./i18n/routing"

const handleLocale = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const response = handleLocale(request)
  const pageRoute = request.nextUrl.pathname.match(
    /^\/(?:nl|en)(\/sign-in|\/sign-up|\/how-it-works)?\/?$/
  )
  const dashboardRoute = request.nextUrl.pathname.match(
    /^\/(?:nl|en)(\/dashboard(?:\/.*)?)$/
  )

  if (dashboardRoute) {
    const url = request.nextUrl.clone()
    url.pathname = dashboardRoute[1].replace("/dashboard", "/Dashboard")
    return NextResponse.rewrite(url, { headers: response.headers })
  }

  // Keep page files in their route groups, while retaining translated URLs.
  if (pageRoute) {
    const url = request.nextUrl.clone()
    url.pathname = pageRoute[1] || "/"
    return NextResponse.rewrite(url, { headers: response.headers })
  }

  return response
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
}
