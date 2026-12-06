import Image from "next/image"
import {
  ArrowUpRight,
  Building2,
  Handshake,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"

export default async function Banner() {
  const t = await getTranslations("Home")
  const nav = await getTranslations("Navigation")
  const benefits = [
    { icon: Handshake, label: t("directPurchase") },
    { icon: ShieldCheck, label: t("noObligation") },
    { icon: MessagesSquare, label: t("clearCommunication") },
    { icon: Building2, label: t("rentedProperties") },
  ]

  return (
    <section
      aria-labelledby="hero-heading"
      className="px-4 pt-5 pb-16 sm:px-6 sm:pt-7 lg:pb-20"
    >
      <div className="mx-auto grid max-w-7xl items-stretch gap-9 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#DCE5DF] lg:aspect-auto lg:min-h-[580px] lg:rounded-none lg:[clip-path:polygon(0_0,100%_0,93%_100%,0_100%)]">
          <Image
            src="/images/Banner.png"
            alt={t("imageAlt")}
            fill
            preload
            sizes="(min-width: 1328px) 616px, (min-width: 1024px) calc((100vw - 96px) / 2), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-center py-2 lg:py-10">
          <p className="flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-primary uppercase sm:text-xs">
            <span aria-hidden="true" className="h-px w-9 shrink-0 bg-[#2E9F6E]" />
            {t("eyebrow")}
          </p>

          <h1
            id="hero-heading"
            className="font-heading mt-6 text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.15] tracking-[-0.04em] text-primary"
          >
            <span className="block">{t("title")}</span>
            <span className="decoration-accent decoration-[5px] underline underline-offset-8">
              {t("titleAccent")}
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
            {t("description")}
          </p>

          <ul className="my-7 grid grid-cols-2 gap-x-5 gap-y-5 border-y border-border py-5 sm:grid-cols-4 sm:gap-x-3">
            {benefits.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col items-start gap-3">
                <Icon
                  size={26}
                  strokeWidth={1.5}
                  className="text-[#227A55]"
                  aria-hidden="true"
                />
                <span className="max-w-28 text-xs leading-5 font-medium text-primary">
                  {label}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard/seller/sell-property"
              className="inline-flex min-h-13 items-center justify-center gap-3 rounded-md bg-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#172E2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {nav("sell")}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex min-h-13 items-center justify-center rounded-md border border-primary px-5 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-accent/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {nav("howItWorks")}
            </Link>
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            {t("note")}
          </p>
        </div>
      </div>
    </section>
  )
}
