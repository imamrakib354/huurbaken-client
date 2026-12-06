import { ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import LanguageSwitch from "./LanguageSwitch"
import Logo from "./Logo"

export default async function Footer() {
  const t = await getTranslations("Footer")
  const nav = await getTranslations("Navigation")
  const columns = [
    { title: t("explore"), links: [{ href: "/", label: nav("home") }, { href: "/how-it-works", label: nav("howItWorks") }, { href: "/about", label: nav("about") }] },
    { title: t("information"), links: [{ href: "/privacy-policy", label: t("privacy") }, { href: "/legal-notice", label: t("legal") }, { href: "/sign-in", label: nav("signIn") }] },
    { title: t("owners"), links: [{ href: "/sell-your-property", label: t("submit") }, { href: "/dashboard", label: t("dashboard") }] },
  ]

  return (
    <footer className="px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-xl">
        <div className="flex flex-col gap-7 bg-[#A8E6CF] px-6 py-10 text-[#0B3D3B] sm:px-10 sm:py-12 md:flex-row md:items-center md:justify-between lg:px-12">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase">{t("eyebrow")}</p>
            <h2 className="font-heading mt-3 text-3xl leading-tight sm:text-4xl">{t("title")}</h2>
            <p className="mt-4 max-w-md text-sm leading-6">{t("description")}</p>
          </div>
          <Link href="/sell-your-property" className="inline-flex w-fit shrink-0 items-center gap-3 rounded-md bg-[#0B3D3B] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#172E2B]">
            {nav("sell")} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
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
                    <li key={link.href}><Link href={link.href} className="text-sm text-white/80 transition-colors hover:text-[#A8E6CF]">{link.label}</Link></li>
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
