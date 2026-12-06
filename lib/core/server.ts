import "server-only"

import { headers } from "next/headers"
import { getAuth } from "@/lib/auth"

export async function getToken() {
  const auth = await getAuth()
  const { token } = await auth.api.getToken({ headers: await headers() })
  if (!token) throw new Error("Could not obtain an authentication token.")
  return token
}

export async function authFetch(api: string, options: RequestInit = {}) {
  const token = await getToken()
  const requestHeaders = new Headers(options.headers)
  requestHeaders.set("Authorization", `Bearer ${token}`)

  return fetch(api, {
    ...options,
    headers: requestHeaders,
    cache: "no-store",
  })
}
