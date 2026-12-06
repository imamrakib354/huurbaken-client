"use client"

import { Building2, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Layers, Tag } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import type { IProperty, PropertyStatus } from "@/lib/types/property"

export const propertyStatuses: PropertyStatus[] = [
  "pending", "under_review", "contacted", "offer_made", "purchased", "rejected",
]

export const statusStyles: Record<PropertyStatus, { badge: string; color: string }> = {
  pending: { badge: "bg-amber-50 text-amber-800", color: "#F5CE62" },
  under_review: { badge: "bg-blue-50 text-blue-800", color: "#93C5FD" },
  contacted: { badge: "bg-violet-50 text-violet-800", color: "#B9A0E8" },
  offer_made: { badge: "bg-emerald-50 text-emerald-800", color: "#A8E6CF" },
  purchased: { badge: "bg-accent/50 text-primary", color: "#138563" },
  rejected: { badge: "bg-red-50 text-red-800", color: "#F3A5A5" },
}

export function AdminHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl lg:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  )
}

export function AdminLoadError({ users = false }: { users?: boolean }) {
  const t = useTranslations("Admin")
  return (
    <div role="alert" className="rounded-xl border border-border bg-white p-6">
      <p className="font-semibold text-primary">{t(users ? "usersError" : "propertiesError")}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("errorHint")}</p>
    </div>
  )
}

export function PropertyStats({ properties }: { properties: IProperty[] }) {
  const t = useTranslations("Admin")
  const format = useFormatter()
  const stats = [
    { label: t("totalProperties"), count: properties.length, icon: Building2, style: "bg-accent/30 text-primary" },
    { label: t("pending"), count: properties.filter(p => p.status === "pending").length, icon: Clock3, style: "bg-amber-50 text-amber-700" },
    { label: t("underReview"), count: properties.filter(p => p.status === "under_review").length, icon: Layers, style: "bg-blue-50 text-blue-700" },
    { label: t("offersMade"), count: properties.filter(p => p.status === "offer_made").length, icon: Tag, style: "bg-violet-50 text-violet-700" },
    { label: t("purchased"), count: properties.filter(p => p.status === "purchased").length, icon: CheckCircle2, style: "bg-emerald-50 text-emerald-700" },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {stats.map(({ label, count, icon: Icon, style }) => (
        <div key={label} className="flex items-start gap-3 rounded-xl border border-border bg-white p-4 lg:py-5">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${style}`}>
            <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs leading-5 text-muted-foreground">{label}</p>
            <p className="mt-1 text-3xl font-semibold text-primary">{format.number(count)}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export function PropertyStatusBadge({ status }: { status: PropertyStatus }) {
  const t = useTranslations("OwnerOverview.statuses")
  return (
    <span className={`inline-flex justify-center rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status].badge}`}>
      {t(status)}
    </span>
  )
}

export function AdminPagination({
  page, total, pageSize, onPageChange, users = false,
}: {
  page: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  users?: boolean
}) {
  const t = useTranslations("Admin")
  const format = useFormatter()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const firstPage = Math.max(1, Math.min(page - 2, pages - 4))
  const visiblePages = Array.from({ length: Math.min(5, pages) }, (_, i) => firstPage + i)

  return (
    <div className="flex flex-col gap-4 border-t border-border px-1 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p role="status" className="text-xs text-muted-foreground">
        {t(users ? "showingUsers" : "showingProperties", {
          from: total ? (page - 1) * pageSize + 1 : 0,
          to: Math.min(page * pageSize, total),
          total,
        })}
      </p>
      {pages > 1 && (
        <nav aria-label={t("pagination")} className="flex items-center gap-1.5">
          <Button variant="outline" size="icon-sm" disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label={t("previousPage")}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          {visiblePages.map(number => (
            <Button key={number} variant={number === page ? "default" : "outline"} size="icon-sm" onClick={() => onPageChange(number)} aria-current={number === page ? "page" : undefined} aria-label={t("goToPage", { page: number })}>
              {format.number(number)}
            </Button>
          ))}
          <Button variant="outline" size="icon-sm" disabled={page === pages} onClick={() => onPageChange(page + 1)} aria-label={t("nextPage")}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  )
}
