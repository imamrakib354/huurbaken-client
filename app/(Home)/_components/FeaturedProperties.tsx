import { Building2 } from "lucide-react"
import { getTranslations } from "next-intl/server"

export default async function FeaturedProperties() {
  const t = await getTranslations("Home.portfolio")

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

        <div className="mt-9 flex flex-col items-center rounded-xl border border-dashed border-[#B8CDC1] bg-background/60 px-6 py-12 text-center sm:py-16">
          <span className="flex size-14 items-center justify-center rounded-lg border border-border bg-white text-primary">
            <Building2 size={28} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-heading text-2xl text-primary">
            {t("emptyTitle")}
          </h3>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            {t("emptyDescription")}
          </p>
        </div>
        <p className="mt-4 text-xs leading-6 text-muted-foreground">
          {t("privacyNote")}
        </p>
      </div>
    </section>
  )
}
