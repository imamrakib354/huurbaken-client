import Image from "next/image"
import { Check, ChevronRight, Coins, FileText, Handshake, Search } from "lucide-react"
import { getTranslations } from "next-intl/server"

export async function generateMetadata() {
  const t = await getTranslations("HowItWorks")
  return { title: `${t("title")} | Huurbaken`, description: t("subtitle") }
}

export default async function HowItWorksPage() {
  const t = await getTranslations("HowItWorks")
  const steps = [
    { key: "submit", icon: FileText },
    { key: "review", icon: Search },
    { key: "contact", icon: Handshake },
    { key: "acquisition", icon: Coins },
  ] as const
  const benefits = ["focus", "clarity", "longTerm"] as const

  return (
    <div className="bg-white px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16">
      <section aria-labelledby="how-it-works-heading" className="mx-auto max-w-7xl">
        <div className="text-center">
          <h1 id="how-it-works-heading" className="font-heading text-3xl font-semibold tracking-tight text-primary sm:text-4xl lg:text-5xl">{t("title")}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{t("subtitle")}</p>
        </div>
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          {steps.map(({ key, icon: Icon }, index) => (
            <li key={key} className="relative text-center">
              <div className="relative mx-auto flex size-24 items-center justify-center rounded-full bg-accent/20">
                <Icon className="size-10 text-primary" strokeWidth={1.4} aria-hidden="true" />
                <span className="absolute -bottom-3 flex size-8 items-center justify-center rounded-full border-4 border-white bg-primary text-xs font-semibold text-white">{index + 1}</span>
              </div>
              {index < steps.length - 1 && <ChevronRight className="absolute top-9 -right-7 hidden size-6 text-primary lg:block" strokeWidth={1.5} aria-hidden="true" />}
              <h2 className="mt-8 text-base font-semibold text-primary">{t(`steps.${key}.title`)}</h2>
              <p className="mx-auto mt-3 max-w-64 text-sm leading-6 text-muted-foreground">{t(`steps.${key}.description`)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="why-huurbaken-heading" className="mx-auto mt-16 grid max-w-7xl items-center gap-8 rounded-2xl bg-accent/15 p-6 sm:mt-20 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:p-12">
        <div>
          <h2 id="why-huurbaken-heading" className="font-heading text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{t("whyTitle")}</h2>
          <ul className="mt-7 space-y-6">
            {benefits.map(key => (
              <li key={key} className="flex items-start gap-4">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#2E9F6E] text-white"><Check className="size-4" aria-hidden="true" /></span>
                <div><h3 className="text-sm font-semibold text-primary">{t(`benefits.${key}.title`)}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{t(`benefits.${key}.description`)}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
          <Image src="/images/how it works image.png" alt={t("imageAlt")} fill sizes="(min-width: 1024px) 40vw, (min-width: 640px) 80vw, 90vw" className="object-cover" />
        </div>
      </section>
    </div>
  )
}
