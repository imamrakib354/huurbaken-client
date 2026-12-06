import { ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"
import { getAdminProperties } from "@/lib/actions/admin"
import { requireRole } from "@/lib/current-user"
import type { IProperty, PropertyStatus } from "@/lib/types/property"
import { AdminHeading, AdminLoadError, PropertyStats } from "./_components/admin-ui"
import OverviewCharts from "./_components/overview-charts"
import PropertiesTable from "./_components/properties-table"

export default async function AdminDashboardPage() {
  await requireRole("admin")
  const t = await getTranslations("Admin")
  let properties: IProperty[]
  try {
    properties = await getAdminProperties()
  } catch {
    return <div className="space-y-6"><AdminHeading title={t("overviewTitle")} description={t("overviewDescription")} /><AdminLoadError /></div>
  }

  const counts: Record<PropertyStatus, number> = { pending: 0, under_review: 0, contacted: 0, offer_made: 0, purchased: 0, rejected: 0 }
  const now = new Date()
  const trend = Array.from({ length: 6 }, (_, index) => ({
    month: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1)).toISOString(),
    purchased: 0,
  }))
  for (const property of properties) {
    counts[property.status]++
    if (property.status === "purchased" && property.purchasedAt) {
      const date = new Date(property.purchasedAt)
      if (!Number.isNaN(date.getTime())) {
        const month = trend.find(point => point.month.slice(0, 7) === date.toISOString().slice(0, 7))
        if (month) month.purchased++
      }
    }
  }
  const recent = [...properties].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5)

  return (
    <div className="space-y-6">
      <AdminHeading title={t("overviewTitle")} description={t("overviewDescription")} />
      <PropertyStats properties={properties} />
      <OverviewCharts counts={counts} trend={trend} total={properties.length} />
      <section aria-labelledby="recent-properties-heading" className="min-w-0 rounded-xl border border-border bg-white p-4 sm:p-5">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="recent-properties-heading" className="font-heading text-xl font-semibold text-primary">{t("recentProperties")}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{t("recentDescription")}</p>
          </div>
          <Link href="/dashboard/admin/properties" className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline">
            {t("viewAllProperties")}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <PropertiesTable properties={recent} compact />
      </section>
    </div>
  )
}
