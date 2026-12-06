import { House } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

export default async function PropertyNotFound() {
  const t = await getTranslations("PropertyDetails")
  return (
    <div className="rounded-xl border border-border bg-white p-10 text-center">
      <House className="mx-auto mb-4 size-10 text-primary/50" aria-hidden="true" />
      <h1 className="font-heading text-2xl font-semibold text-primary">{t("notFoundTitle")}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{t("notFound")}</p>
      <Link href="/dashboard/seller" className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90">{t("backToProperties")}</Link>
    </div>
  )
}
