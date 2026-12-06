"use client"

import { useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import LanguageSwitch from "./LanguageSwitch"
import Logo from "./Logo"

export default function Navbar() {
  const t = useTranslations("Navigation")
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const links = [
    { href: "/", label: t("home") },
    { href: "/how-it-works", label: t("howItWorks") },
    { href: "/about", label: t("about") },
  ]

  return (
    <header className="sticky top-0 z-40 bg-[#F7F5EE]/95 px-4 pt-4 pb-2 backdrop-blur-sm sm:px-6">
      <div className="mx-auto max-w-7xl rounded-xl bg-[#0B3D3B] px-5 text-white shadow-[0_8px_24px_rgba(11,61,59,0.08)] lg:px-7">
        <div className="flex min-h-20 items-center justify-between gap-6">
          <Logo />
          <nav aria-label={t("menuTitle")} className="hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={`relative py-2 text-[13px] font-medium transition-colors hover:text-[#A8E6CF] ${pathname === link.href ? "text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-[#A8E6CF]" : "text-white/80"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-5 lg:flex">
            <LanguageSwitch />
            <Link href="/sign-in" className="text-[13px] font-medium text-white/90 hover:text-[#A8E6CF]">{t("signIn")}</Link>
            <Link href="/sell-your-property" className="inline-flex items-center gap-2 rounded-md bg-[#A8E6CF] px-5 py-3.5 text-[13px] font-semibold text-[#0B3D3B] transition-colors hover:bg-white">
              {t("sell")} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <button type="button" aria-label={t("menu")} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} className="rounded-md p-2 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#A8E6CF] lg:hidden">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {open && (
          <nav id="mobile-navigation" aria-label={t("menuTitle")} className="flex flex-col gap-1 border-t border-white/15 pt-3 pb-5 lg:hidden">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} aria-current={pathname === link.href ? "page" : undefined} className={`rounded-md px-2 py-3 text-sm hover:bg-white/10 ${pathname === link.href ? "text-[#A8E6CF]" : ""}`}>
                {link.label}
              </Link>
            ))}
            <Link href="/sign-in" onClick={() => setOpen(false)} className="rounded-md px-2 py-3 text-sm hover:bg-white/10">{t("signIn")}</Link>
            <div className="px-1"><LanguageSwitch /></div>
            <Link href="/sell-your-property" onClick={() => setOpen(false)} className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-[#A8E6CF] px-5 py-3.5 text-sm font-semibold text-[#0B3D3B]">
              {t("sell")} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}
