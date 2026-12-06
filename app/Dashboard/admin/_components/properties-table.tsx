"use client"

import Image from "next/image"
import { House, MapPin } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { IProperty } from "@/lib/types/property"
import PropertyStatusDialog from "./property-status-dialog"
import OfferResponseSummary from "@/components/shared/OfferResponseSummary"

export default function PropertiesTable({ properties, compact = false }: { properties: IProperty[]; compact?: boolean }) {
  const t = useTranslations("Admin")
  const types = useTranslations("OwnerOverview.propertyTypes")
  const format = useFormatter()

  return (
    <Table className={compact ? "min-w-[650px]" : "min-w-[900px]"}>
      <TableHeader className="bg-[#F1F5F2]">
        <TableRow className="hover:bg-transparent [&_th]:h-11 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-primary">
          <TableHead className="rounded-l-lg pl-3">{t("property")}</TableHead>
          {!compact && <TableHead>{t("type")}</TableHead>}
          <TableHead>{t("location")}</TableHead>
          {!compact && <TableHead>{t("units")}</TableHead>}
          <TableHead>{t("expectedPrice")}</TableHead>
          <TableHead>{t("status")}</TableHead>
          <TableHead className="rounded-r-lg">{t("submitted")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {properties.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={compact ? 5 : 7} className="py-14 text-center">
              <House className="mx-auto mb-3 size-8 text-primary/50" aria-hidden="true" />
              <p className="font-medium text-primary">{t("noProperties")}</p>
              <p className="mt-2 text-xs text-muted-foreground">{t("noPropertiesHint")}</p>
            </TableCell>
          </TableRow>
        ) : properties.map(property => (
          <TableRow key={property._id} className="border-border hover:bg-background/50 [&_td]:py-4 [&_td]:text-xs">
            <TableCell className="pl-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-accent/20 text-primary">
                  {property.image ? (
                    <Image src={property.image} alt="" fill sizes="56px" unoptimized className="object-cover" />
                  ) : <House className="size-6" strokeWidth={1.5} aria-hidden="true" />}
                </div>
                <div className="min-w-0">
                  <p className="max-w-52 truncate text-sm font-semibold text-primary" title={property.title}>{property.title}</p>
                  <p className="mt-1 text-muted-foreground">
                    {compact ? types(property.propertyType) : t("propertySummary", {
                      count: property.numberOfUnits,
                      size: format.number(property.propertySize),
                    })}
                  </p>
                </div>
              </div>
            </TableCell>
            {!compact && <TableCell><span className="rounded-full bg-accent/25 px-2.5 py-1 text-primary">{types(property.propertyType)}</span></TableCell>}
            <TableCell><span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />{property.city}</span></TableCell>
            {!compact && <TableCell>{format.number(property.numberOfUnits)}</TableCell>}
            <TableCell>{typeof property.expectedPrice === "number" ? format.number(property.expectedPrice, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }) : "—"}</TableCell>
            <TableCell>
              <div className="space-y-2">
                <PropertyStatusDialog property={property} />
                <OfferResponseSummary property={property} compact />
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {format.dateTime(new Date(property.createdAt), { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Berlin" })}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
