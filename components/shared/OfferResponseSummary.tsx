"use client"

import { useFormatter, useTranslations } from "next-intl"
import type { IProperty, OfferResponseState } from "@/lib/types/property"

const responseColors: Record<OfferResponseState, string> = {
  pending: "bg-muted text-muted-foreground",
  accepted: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
  countered: "bg-amber-50 text-amber-800",
}

export default function OfferResponseSummary({ property, compact = false }: {
  property: Pick<IProperty, "offerResponse" | "counterOfferPrice" | "offerRespondedAt">
  compact?: boolean
}) {
  const t = useTranslations("Offers")
  const format = useFormatter()
  const response = property.offerResponse
  if (!response) return null
  const respondedAt = property.offerRespondedAt ? new Date(property.offerRespondedAt) : null

  return (
    <div data-slot="offer-response" className={compact ? "space-y-1.5 text-xs" : "space-y-2 rounded-lg border border-border bg-background/40 p-4 text-sm"}>
      {!compact && <p className="text-xs font-medium text-muted-foreground">{t("responseLabel")}</p>}
      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${responseColors[response]}`}>
        {t(`responses.${response}`)}
      </span>
      {response === "countered" && typeof property.counterOfferPrice === "number" && (
        <p className="font-semibold text-primary">
          {t("counterPrice", { price: format.number(property.counterOfferPrice, { style: "currency", currency: "EUR", maximumFractionDigits: 2 }) })}
        </p>
      )}
      {!compact && respondedAt && !Number.isNaN(respondedAt.getTime()) && (
        <p className="text-xs text-muted-foreground">
          {t("respondedAt", { date: format.dateTime(respondedAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) })}
        </p>
      )}
    </div>
  )
}
