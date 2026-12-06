import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"

import { requireUser } from "@/lib/current-user"

export default async function DashboardPage() {
  const user = await requireUser()
  const locale = await getLocale()
  redirect(`/${locale}/dashboard/${user.role}`)
}
