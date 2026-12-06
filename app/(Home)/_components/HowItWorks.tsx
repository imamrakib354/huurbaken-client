import { ArrowUpRight, ClipboardCheck, FilePenLine, Handshake } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"

export default async function HowItWorks() {
  const t = await getTranslations("Home.process")
  const steps = [
    {
      number: "01",
      icon: FilePenLine,
      title: t("submitTitle"),
      description: t("submitDescription"),
    },
    {
      number: "02",
      icon: ClipboardCheck,
      title: t("reviewTitle"),
      description: t("reviewDescription"),
    },
    {
      number: "03",
      icon: Handshake,
      title: t("offerTitle"),
      description: t("offerDescription"),
    },
  ]

  return (
    <section
      id="how-it-works"
      aria-labelledby="process-heading"
      className="bg-accent/15 px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#227A55] uppercase">
            {t("eyebrow")}
          </p>
          <h2
            id="process-heading"
            className="mt-4 font-heading text-3xl leading-tight tracking-tight text-primary sm:text-4xl lg:text-5xl"
          >
            {t("title")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            {t("description")}
          </p>
        </div>

        <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-0">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <li
              key={number}
              className="border-b border-border pb-8 last:border-b-0 md:border-b-0 md:border-l md:px-8 md:pb-0 md:first:border-l-0 lg:px-12"
            >
              <span className="flex size-14 items-center justify-center rounded-xl bg-accent/40 text-primary">
                <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <p
                className="mt-5 font-heading text-4xl text-[#227A55]"
                aria-hidden="true"
              >
                {number}
              </p>
              <h3 className="mt-3 font-heading text-2xl leading-tight text-primary lg:text-3xl">
                {title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 text-center">
          <Link
            href="/how-it-works"
            className="inline-flex min-h-13 items-center justify-center gap-3 rounded-md bg-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#172E2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {t("cta")}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
