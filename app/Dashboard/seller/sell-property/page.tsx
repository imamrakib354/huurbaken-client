import { requireRole } from "@/lib/current-user"
import PropertyForm from "./_components/property-form"

export default async function SellPropertyPage() {
  const user = await requireRole("seller")
  return <PropertyForm user={{ name: user.name, email: user.email }} />
}
