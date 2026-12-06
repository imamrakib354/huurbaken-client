import { getTranslations } from "next-intl/server"

import { getAdminProperties } from "@/lib/actions/admin"
import { requireRole } from "@/lib/current-user"
import type { IProperty } from "@/lib/types/property"
import { AdminHeading, AdminLoadError } from "../_components/admin-ui"
import PropertiesList from "../_components/properties-list"

export default async function PropertiesPage() {
  await requireRole("admin")
  const t = await getTranslations("Admin")
  let properties: IProperty[] | null = null
  try {
    properties = await getAdminProperties()
  } catch {
    // Keep an unavailable API distinct from an empty property list.
  }

  return (
    <div className="space-y-6">
      <AdminHeading title={t("propertiesTitle")} description={t("propertiesDescription")} />
      {properties ? <PropertiesList properties={properties} /> : <AdminLoadError />}
    </div>
  )
}
