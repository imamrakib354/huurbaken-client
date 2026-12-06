import { getTranslations } from "next-intl/server"

import { getAdminUsers } from "@/lib/actions/admin"
import { requireRole } from "@/lib/current-user"
import type { IAdminUser } from "@/lib/types/user"
import { AdminHeading, AdminLoadError } from "../_components/admin-ui"
import UsersList from "../_components/users-list"

export default async function UsersPage() {
  await requireRole("admin")
  const t = await getTranslations("Admin")
  let users: IAdminUser[] | null = null
  try {
    users = await getAdminUsers()
  } catch {
    // The users API is implemented separately by the backend.
  }

  return (
    <div className="space-y-6">
      <AdminHeading title={t("usersTitle")} description={t("usersDescription")} />
      {users ? <UsersList users={users} /> : <AdminLoadError users />}
    </div>
  )
}
