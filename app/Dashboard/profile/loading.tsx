import { getTranslations } from "next-intl/server"
import { Skeleton } from "@/components/ui/skeleton"

export default async function ProfileLoading() {
  const t = await getTranslations("Profile")
  return (
    <div role="status" aria-label={t("loading")} className="mx-auto max-w-5xl space-y-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton aria-hidden="true" className="h-10 w-56" />
      <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />
    </div>
  )
}
