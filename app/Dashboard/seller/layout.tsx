import { requireRole } from "@/lib/current-user"

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("seller")
  return children
}
