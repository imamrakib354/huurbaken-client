import Image from "next/image"
import { notFound } from "next/navigation"
import { Building2, ChevronRight, FileText, House, MapPin, Maximize, UserRound } from "lucide-react"
import { getFormatter, getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"
import { getProperty } from "@/lib/actions/properties"
import { requireRole } from "@/lib/current-user"
import type { IProperty, PropertyStatus } from "@/lib/types/property"
import OverviewRefresh from "../../_components/overview-refresh"
import PropertyActions from "../../_components/property-actions"
import OfferResponseDialog from "../../_components/offer-response-dialog"
import OfferResponseSummary from "@/components/shared/OfferResponseSummary"

const statusColors: Record<PropertyStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  under_review: "bg-blue-100 text-blue-800",
  contacted: "bg-violet-100 text-violet-800",
  offer_made: "bg-emerald-100 text-emerald-800",
  purchased: "bg-accent text-primary",
  rejected: "bg-red-100 text-red-800",
}

export default async function PropertyDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("seller")
  const { id } = await params
  const t = await getTranslations("PropertyDetails")
  const labels = await getTranslations("OwnerOverview")
  const fields = await getTranslations("PropertyForm")
  const format = await getFormatter()
  let property: IProperty | null
  try {
    property = await getProperty(id)
  } catch {
    return (
      <div role="alert" className="rounded-xl border border-border bg-white p-6">
        <h1 className="text-lg font-semibold text-primary">{t("loadError")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("loadErrorHint")}</p>
        <Link href="/dashboard/seller" className="mt-4 inline-block text-sm font-medium text-primary underline">{t("backToProperties")}</Link>
      </div>
    )
  }
  if (!property) notFound()

  const money = (value?: number) => typeof value === "number"
    ? format.number(value, { style: "currency", currency: "EUR", maximumFractionDigits: 2 })
    : "—"
  const rentalLabels = {
    fully_rented: fields("fullyRented"),
    partially_rented: fields("partiallyRented"),
    vacant: fields("vacant"),
  }
  const propertyRows = [
    { label: fields("type"), value: labels(`propertyTypes.${property.propertyType}`) },
    { label: fields("rentalStatus"), value: rentalLabels[property.rentalStatus] },
    { label: t("units"), value: format.number(property.numberOfUnits) },
    { label: t("size"), value: `${format.number(property.propertySize)} m²` },
    { label: fields("city"), value: property.city },
    { label: fields("postalCode"), value: property.postalCode },
    { label: t("address"), value: property.address || "—" },
    { label: t("monthlyIncome"), value: money(property.monthlyRentalIncome) },
    { label: t("expectedPrice"), value: money(property.expectedPrice) },
    ...(typeof property.offerPrice === "number" ? [{ label: t("offerPrice"), value: money(property.offerPrice) }] : []),
    ...(typeof property.purchasePrice === "number" ? [{ label: t("purchasePrice"), value: money(property.purchasePrice) }] : []),
  ]
  const ownerRows = [
    { label: fields("ownerName"), value: property.ownerName },
    { label: fields("email"), value: property.ownerEmail },
    { label: t("phone"), value: property.ownerPhone || "—" },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <OverviewRefresh />
      <nav aria-label={t("breadcrumb")} className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/dashboard/seller" className="hover:text-primary hover:underline">{labels("myProperties")}</Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span aria-current="page">{t("title")}</span>
      </nav>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{t("title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <PropertyActions property={property} fromDetails />
      </div>
      {property.status !== "pending" && <p className="text-xs text-muted-foreground">{t("pendingOnly")}</p>}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl border border-border bg-white">
          {property.image ? (
            <Image src={property.image} alt={property.title} fill sizes="(min-width: 1024px) 60vw, 100vw" unoptimized className="object-cover" />
          ) : (
            <div className="text-center text-muted-foreground"><House className="mx-auto mb-3 size-12 text-primary/50" strokeWidth={1.3} aria-hidden="true" /><p className="text-sm">{t("noImage")}</p></div>
          )}
        </div>
        <section aria-labelledby="property-summary-heading" className="flex flex-col justify-center rounded-xl bg-accent/25 p-6 sm:p-8">
          {property.status === "offer_made" ? <OfferResponseDialog property={property} /> : <span className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${statusColors[property.status]}`}>{labels(`statuses.${property.status}`)}</span>}
          <h2 id="property-summary-heading" className="mt-4 font-heading text-2xl font-semibold break-words text-primary sm:text-3xl">{property.title}</h2>
          <ul className="mt-6 space-y-4 text-sm text-primary">
            <li className="flex items-center gap-3"><MapPin className="size-5 shrink-0" aria-hidden="true" />{property.city}</li>
            <li className="flex items-center gap-3"><Building2 className="size-5 shrink-0" aria-hidden="true" />{t("rentalUnits", { count: property.numberOfUnits })}</li>
            <li className="flex items-center gap-3"><Maximize className="size-5 shrink-0" aria-hidden="true" />{format.number(property.propertySize)} m²</li>
          </ul>
          <p className="mt-7 text-xs leading-5 text-muted-foreground">{t("submittedOn", { date: format.dateTime(new Date(property.createdAt), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" }) })}</p>
        </section>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-white p-5 sm:p-6" aria-labelledby="property-info-heading">
          <h2 id="property-info-heading" className="flex items-center gap-2 font-heading text-lg font-semibold text-primary"><Building2 className="size-5" aria-hidden="true" />{t("propertyInformation")}</h2>
          <dl className="mt-4 divide-y divide-border">
            {propertyRows.map(row => (
              <div key={row.label} className="flex items-start justify-between gap-5 py-3 text-sm">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="max-w-[60%] text-right font-medium break-words text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
          {property.offerResponse && <div className="mt-4"><OfferResponseSummary property={property} /></div>}
        </section>
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-white p-5 sm:p-6" aria-labelledby="owner-info-heading">
            <h2 id="owner-info-heading" className="flex items-center gap-2 font-heading text-lg font-semibold text-primary"><UserRound className="size-5" aria-hidden="true" />{t("ownerInformation")}</h2>
            <dl className="mt-4 divide-y divide-border">
              {ownerRows.map(row => (
                <div key={row.label} className="flex items-start justify-between gap-5 py-3 text-sm">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="max-w-[65%] text-right font-medium break-words text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-xl border border-border bg-white p-5 sm:p-6" aria-labelledby="property-description-heading">
            <h2 id="property-description-heading" className="flex items-center gap-2 font-heading text-lg font-semibold text-primary"><FileText className="size-5" aria-hidden="true" />{t("description")}</h2>
            <p className="mt-4 text-sm leading-7 whitespace-pre-wrap break-words text-muted-foreground">{property.description || t("noDescription")}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
