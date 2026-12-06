import { Eye } from "lucide-react"

import { Link } from "@/i18n/navigation"
import type { IProperty } from "@/lib/types/property"
import { getTranslations } from "next-intl/server"
import DeletePropertyDialog from "./delete-property-dialog"
import UpdatePropertyDialog from "./update-property-dialog"

export default async function PropertyActions({ property, fromDetails = false }: { property: IProperty; fromDetails?: boolean }) {
  const t = await getTranslations("OwnerOverview")
  return (
    <div className="flex justify-end gap-2">
      {!fromDetails && (
        <Link href={`/dashboard/seller/properties/${property._id}`} title={t("viewDetails")} aria-label={t("viewDetails")} className="inline-flex size-7 items-center justify-center rounded-md bg-accent/30 text-primary transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <Eye className="size-4" aria-hidden="true" />
        </Link>
      )}
      <UpdatePropertyDialog property={property} iconOnly={!fromDetails} />
      <DeletePropertyDialog property={property} iconOnly={!fromDetails} fromDetails={fromDetails} />
    </div>
  )
}
