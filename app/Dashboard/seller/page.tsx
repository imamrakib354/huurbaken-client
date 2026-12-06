import {
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  House,
  MessageSquareText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { getFormatter, getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Link } from "@/i18n/navigation"
import { getMyProperties } from "@/lib/actions/properties"
import { requireRole } from "@/lib/current-user"
import type { IProperty, PropertyStatus } from "@/lib/types/property"
import OverviewRefresh from "./_components/overview-refresh"

const statusColors: Record<PropertyStatus, string> = {
  pending: "bg-amber-50 text-amber-800",
  under_review: "bg-blue-50 text-blue-800",
  contacted: "bg-sky-50 text-sky-800",
  offer_made: "bg-emerald-50 text-emerald-800",
  purchased: "bg-accent text-primary",
  rejected: "bg-red-50 text-red-700",
}

export default async function SellerDashboardPage() {
  const user = await requireRole("seller")
  const t = await getTranslations("OwnerOverview")
  const format = await getFormatter()
  let properties: IProperty[] = []
  let loadError = false

  try {
    properties = await getMyProperties()
  } catch {
    loadError = true
  }

  const stats = [
    { label: t("totalProperties"), value: properties.length, icon: Building2 },
    {
      label: t("pending"),
      value: properties.filter((p) => p.status === "pending").length,
      icon: Clock3,
    },
    {
      label: t("underReview"),
      value: properties.filter((p) => p.status === "under_review").length,
      icon: Eye,
    },
    {
      label: t("offersReceived"),
      value: properties.filter((p) => p.status === "offer_made").length,
      icon: MessageSquareText,
    },
    {
      label: t("purchased"),
      value: properties.filter((p) => p.status === "purchased").length,
      icon: CheckCircle2,
    },
  ]

  return (
    <div className="space-y-7">
      <OverviewRefresh />
      <div>
        <p className="text-xs text-muted-foreground">{t("breadcrumb")}</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
          {t("welcome", { name: user.name.trim().split(/\s+/)[0] })}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t("description")}
        </p>
      </div>

      {loadError ? (
        <div role="alert" className="rounded-lg border border-border bg-white p-6">
          <p className="font-medium text-primary">{t("loadError")}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("loadErrorHint")}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-lg border border-border bg-white p-4">
                <span className="flex size-9 items-center justify-center rounded-md bg-accent/30 text-primary">
                  <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold text-primary">
                  {format.number(value)}
                </p>
              </div>
            ))}
          </div>

          <section aria-labelledby="owner-properties-heading" className="min-w-0 rounded-xl border border-border bg-white p-4 sm:p-5">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="owner-properties-heading" className="text-lg font-semibold text-primary">
                  {t("myProperties")}
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {t("propertyCount", { count: properties.length })}
                </p>
              </div>
              <Link
                href="/dashboard/seller/sell-property"
                className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-[#172E2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Plus size={15} aria-hidden="true" />
                {t("sellProperty")}
              </Link>
            </div>

            <Table className="min-w-[650px]">
              <TableHeader className="bg-[#F0F5F1]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="rounded-l-md px-3 text-xs font-semibold text-primary">{t("property")}</TableHead>
                  <TableHead className="text-xs font-semibold text-primary">{t("city")}</TableHead>
                  <TableHead className="text-xs font-semibold text-primary">{t("expectedPrice")}</TableHead>
                  <TableHead className="text-xs font-semibold text-primary">{t("status")}</TableHead>
                  <TableHead className="text-xs font-semibold text-primary">{t("submitted")}</TableHead>
                  <TableHead className="rounded-r-md text-right text-xs font-semibold text-primary">{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {properties.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="py-12 text-center whitespace-normal">
                      <House className="mx-auto mb-3 size-7 text-primary/60" aria-hidden="true" />
                      <p className="font-medium text-primary">{t("emptyTitle")}</p>
                      <p className="mt-2 text-xs text-muted-foreground">{t("emptyDescription")}</p>
                    </TableCell>
                  </TableRow>
                ) : properties.map((property) => (
                  <TableRow key={property._id} className="border-border hover:bg-background/60">
                    <TableCell className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-accent/25 text-primary">
                          <House size={19} strokeWidth={1.5} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="max-w-52 truncate text-sm font-semibold text-primary" title={property.title}>
                            {property.title}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {t(`propertyTypes.${property.propertyType}`)}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">{property.city}</TableCell>
                    <TableCell className="text-xs">
                      {typeof property.expectedPrice === "number"
                        ? format.number(property.expectedPrice, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex min-w-28 justify-center rounded-full px-3 py-1 text-[11px] font-medium ${statusColors[property.status]}`}>
                        {t(`statuses.${property.status}`)}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {format.dateTime(new Date(property.createdAt), {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "Europe/Berlin",
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" size="icon-sm" title={t("viewDetails")} aria-label={t("viewDetails")} className="rounded-md bg-accent/30 text-primary hover:bg-accent/50">
                          <Eye aria-hidden="true" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" title={t("editProperty")} aria-label={t("editProperty")} disabled={property.status !== "pending"} className="rounded-md bg-background text-primary hover:bg-accent/30">
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" title={t("deleteProperty")} aria-label={t("deleteProperty")} disabled={property.status !== "pending"} className="rounded-md bg-red-50 text-red-600 hover:bg-red-100">
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </>
      )}
    </div>
  )
}
