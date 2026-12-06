import { requireRole } from "@/lib/current-user"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("admin")
  return children
}
