"use client"

import { useLocale, useTranslations } from "next-intl"
import { usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

export default function LanguageSwitch({
  variant = "dark",
}: {
  variant?: "dark" | "light" | "navbar"
}) {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations("Navigation")
  const light = variant === "light"
  const navbar = variant === "navbar"
  const segmented = light || navbar

  return (
    <nav
      aria-label={t("language")}
      className={cn(
        "flex shrink-0 items-center text-xs font-semibold tracking-wide",
        light && "rounded-full border border-border bg-white/50 p-1",
        navbar && "rounded-full border border-white/25 bg-white/5 p-1",
        !segmented && "gap-1"
      )}
    >
      {(["nl", "en"] as const).map((language, index) => (
        <span key={language} className="flex items-center gap-1">
          {index > 0 && !segmented && (
            <span aria-hidden="true" className="text-white/40">/</span>
          )}
          <a
            href={`/${language}${pathname === "/" ? "" : pathname}`}
            aria-current={locale === language ? "true" : undefined}
            lang={language}
            hrefLang={language}
            className={cn(
              "py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E9F6E]",
              segmented ? "rounded-full px-3.5" : "rounded-sm px-1",
              light && (locale === language ? "bg-primary text-white" : "text-primary hover:bg-accent/40"),
              navbar && (locale === language ? "bg-accent text-primary" : "text-white/80 hover:bg-white/10"),
              !segmented && (locale === language ? "text-[#A8E6CF]" : "text-white/70 hover:text-[#A8E6CF]")
            )}
          >
            {language.toUpperCase()}
          </a>
        </span>
      ))}
    </nav>
  )
}
