import { ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import LanguageSwitch from "./LanguageSwitch"
import Logo from "./Logo"
import DemoNotice from "./DemoNotice"

export default async function Footer() {
  const t = await getTranslations("Footer")
  const nav = await getTranslations("Navigation")
  const columns: { title: string; links: { href?: string; notice?: "privacy" | "legal"; label: string }[] }[] = [
    { title: t("explore"), links: [{ href: "/", label: nav("home") }, { href: "/how-it-works", label: nav("howItWorks") }] },
    { title: t("information"), links: [{ notice: "privacy", label: t("privacy") }, { notice: "legal", label: t("legal") }, { href: "/sign-in", label: nav("signIn") }] },
    { title: t("owners"), links: [{ href: "/dashboard/seller/sell-property", label: t("submit") }, { href: "/dashboard", label: t("dashboard") }] },
  ]

  return (
    <footer className="px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-xl">
        <div className="relative overflow-hidden border-b border-white/15 bg-primary px-6 py-12 text-white sm:px-10 sm:py-14 lg:px-12">
          <svg viewBox="0 0 300 220" fill="none" stroke="currentColor" strokeWidth="1" className="pointer-events-none absolute right-4 bottom-0 hidden h-52 text-accent/30 sm:block" aria-hidden="true">
            <path d="M15 215h270M40 215V95l110-60 85 50v130M150 35v180M40 95l110 55 85-65M65 215V125l60 30v60M175 215v-65l35-22v87M15 215v-65l25-14M235 215v-92l40 23v69M70 80V50l80-44 60 35v28M150 6v29M90 98V65l40-23v79M170 55l25 14M90 162l20 10M90 190l20 10M175 170l35-21M175 195l35-21" />
          </svg>
          <div className="relative max-w-xl">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-accent uppercase">{t("eyebrow")}</p>
            <h2 className="font-heading mt-3 text-3xl leading-tight sm:text-4xl">{t("title")}</h2>
            <p className="mt-4 text-sm leading-6 text-white/80">{t("description")}</p>
            <Link href="/dashboard/seller/sell-property" className="mt-6 inline-flex w-fit items-center gap-3 rounded-md bg-accent px-6 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-white">
              {nav("sell")} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="bg-[#0B3D3B] px-6 pt-12 pb-7 text-white sm:px-10 lg:px-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-60 text-sm leading-6 text-[#C6DED4]">{t("tagline")}</p>
            </div>
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-xs font-semibold tracking-[0.1em] uppercase">{column.title}</h3>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.notice ? (
                        <DemoNotice type={link.notice} className="text-left text-sm text-white/80 transition-colors hover:text-accent">{link.label}</DemoNotice>
                      ) : <Link href={link.href ?? "/"} className="text-sm text-white/80 transition-colors hover:text-accent">{link.label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col gap-3 border-t border-white/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-[#C6DED4]">© {new Date().getFullYear()} Huurbaken. {t("copyright")}</p>
            <LanguageSwitch />
          </div>
        </div>
      </div>
    </footer>
  )
}
