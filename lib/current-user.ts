import "server-only"

import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"

import { getAuth } from "@/lib/auth"

export type DashboardUser = {
  name: string
  email: string
  image?: string | null
  role: "seller" | "admin"
}

export const requireUser = cache(async () => {
  const auth = await getAuth()
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  })
  const user = session?.user

  if (!user || (user.role !== "seller" && user.role !== "admin")) {
    const locale = await getLocale()
    redirect(`/${locale}/sign-in`)
  }

  return user
})

export async function requireRole(role: "seller" | "admin") {
  const user = await requireUser()

  if (user.role !== role) {
    const locale = await getLocale()
    redirect(`/${locale}/dashboard/${user.role}`)
  }

  return user
}
