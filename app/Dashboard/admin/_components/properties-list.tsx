"use client"

import { useState } from "react"
import { RotateCcw, Search } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { IProperty, PropertyType } from "@/lib/types/property"
import { AdminPagination, PropertyStats, propertyStatuses } from "./admin-ui"
import PropertiesTable from "./properties-table"

const initialFilters = { search: "", type: "", status: "", city: "", page: 1 }
const pageSize = 5
const propertyTypes: PropertyType[] = ["apartment", "house", "residential_building", "portfolio"]

export default function PropertiesList({ properties }: { properties: IProperty[] }) {
  const t = useTranslations("Admin")
  const labels = useTranslations("OwnerOverview")
  const [filters, setFilters] = useState(initialFilters)
  const cities = [...new Set(properties.map(property => property.city))].sort((a, b) => a.localeCompare(b))
  const search = filters.search.trim().toLocaleLowerCase()
  const filtered = properties.filter(property => (
    (!search || [property.title, property.city, property.ownerName, property.ownerEmail].some(value => value?.toLocaleLowerCase().includes(search))) &&
    (!filters.type || property.propertyType === filters.type) &&
    (!filters.status || property.status === filters.status) &&
    (!filters.city || property.city === filters.city)
  ))
  const page = Math.min(filters.page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  function updateFilter(key: "search" | "type" | "status" | "city", value: string) {
    setFilters(current => ({ ...current, [key]: value, page: 1 }))
  }

  return (
    <>
      <div role="search" aria-label={t("filterProperties")} className="grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2 xl:grid-cols-[minmax(200px,2fr)_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" />
          <Input aria-label={t("searchProperties")} placeholder={t("searchProperties")} value={filters.search} onChange={event => updateFilter("search", event.target.value)} className="h-10 bg-white pl-9" />
        </div>
        <NativeSelect aria-label={t("type")} value={filters.type} onChange={event => updateFilter("type", event.target.value)} className="w-full [&_select]:h-10">
          <NativeSelectOption value="">{t("allTypes")}</NativeSelectOption>
          {propertyTypes.map(type => <NativeSelectOption key={type} value={type}>{labels(`propertyTypes.${type}`)}</NativeSelectOption>)}
        </NativeSelect>
        <NativeSelect aria-label={t("status")} value={filters.status} onChange={event => updateFilter("status", event.target.value)} className="w-full [&_select]:h-10">
          <NativeSelectOption value="">{t("allStatuses")}</NativeSelectOption>
          {propertyStatuses.map(status => <NativeSelectOption key={status} value={status}>{labels(`statuses.${status}`)}</NativeSelectOption>)}
        </NativeSelect>
        <NativeSelect aria-label={t("location")} value={filters.city} onChange={event => updateFilter("city", event.target.value)} className="w-full [&_select]:h-10">
          <NativeSelectOption value="">{t("allCities")}</NativeSelectOption>
          {cities.map(city => <NativeSelectOption key={city} value={city}>{city}</NativeSelectOption>)}
        </NativeSelect>
        <Button variant="outline" onClick={() => setFilters(initialFilters)} className="h-10"><RotateCcw aria-hidden="true" />{t("reset")}</Button>
      </div>
      <PropertyStats properties={properties} />
      <section aria-label={t("propertiesTitle")} className="min-w-0 rounded-xl border border-border bg-white p-4 sm:p-5">
        <PropertiesTable properties={filtered.slice((page - 1) * pageSize, page * pageSize)} />
        <AdminPagination page={page} total={filtered.length} pageSize={pageSize} onPageChange={page => setFilters(current => ({ ...current, page }))} />
      </section>
    </>
  )
}
