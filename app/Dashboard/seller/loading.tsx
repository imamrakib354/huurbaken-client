import { getTranslations } from "next-intl/server"
import { Skeleton } from "@/components/ui/skeleton"

export default async function Loading() {
  const t = await getTranslations("OwnerOverview")

  return (
    <div role="status" aria-label={t("loading")} className="space-y-7">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden="true" className="space-y-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div aria-hidden="true" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {[0, 1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-32 rounded-lg" />
        ))}
      </div>
      <Skeleton aria-hidden="true" className="h-72 w-full rounded-xl" />
    </div>
  )
}
