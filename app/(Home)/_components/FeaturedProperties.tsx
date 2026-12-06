import Image from "next/image"
import { Building2, MapPin } from "lucide-react"
import { getFormatter, getTranslations } from "next-intl/server"
import { getRecentProperties } from "@/lib/actions/properties"
import type { IRecentProperty } from "@/lib/types/property"

export default async function FeaturedProperties() {
  const t = await getTranslations("Home.portfolio")
  const types = await getTranslations("OwnerOverview.propertyTypes")
  const format = await getFormatter()
  let properties: IRecentProperty[] = []
  let loadError = false
  try {
    properties = await getRecentProperties()
  } catch {
    loadError = true
  }

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="bg-white px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.18em] text-[#227A55] uppercase">
          {t("eyebrow")}
          <span aria-hidden="true" className="h-px w-16 bg-border" />
        </p>
        <h2
          id="portfolio-heading"
          className="mt-4 font-heading text-3xl leading-tight tracking-tight text-primary sm:text-4xl lg:text-5xl"
        >
          {t("title")}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          {t("description")}
        </p>

        {properties.length > 0 ? (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map(property => (
              <article key={property._id} className="overflow-hidden rounded-xl border border-border bg-white">
                <div className="relative flex aspect-[16/10] items-center justify-center bg-accent/15">
                  {property.image ? <Image src={property.image} alt={property.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" unoptimized className="object-cover" /> : <Building2 className="size-12 text-primary/40" aria-hidden="true" />}
                </div>
                <div className="p-5">
                  <p className="text-xs text-muted-foreground">{types(property.propertyType)}</p>
                  <h3 className="mt-2 font-heading text-xl font-semibold text-primary">{property.title}</h3>
                  <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" aria-hidden="true" />{property.city}</p>
                  <p className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">{t("summary", { size: format.number(property.propertySize), units: property.numberOfUnits })}</p>
                </div>
              </article>
            ))}
          </div>
        ) : <div className="mt-9 flex flex-col items-center rounded-xl border border-dashed border-[#B8CDC1] bg-background/60 px-6 py-12 text-center sm:py-16">
          <span className="flex size-14 items-center justify-center rounded-lg border border-border bg-white text-primary">
            <Building2 size={28} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-heading text-2xl text-primary">
            {t(loadError ? "errorTitle" : "emptyTitle")}
          </h3>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            {t(loadError ? "errorDescription" : "emptyDescription")}
          </p>
        </div>}
        <p className="mt-4 text-xs leading-6 text-muted-foreground">
          {t("privacyNote")}
        </p>
      </div>
    </section>
  )
}
