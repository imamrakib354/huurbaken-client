"use client"

import { useTranslations } from "next-intl"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import LanguageSwitch from "@/components/shared/LanguageSwitch"
import { Link } from "@/i18n/navigation"
import type { DashboardUser } from "@/lib/current-user"

export default function DashboardHeader({ user }: { user: DashboardUser }) {
  const t = useTranslations("Dashboard")
  const { open, openMobile, isMobile } = useSidebar()
  const expanded = isMobile ? openMobile : open

  return (
    <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-6 lg:px-8">
      <SidebarTrigger
        aria-label={t(expanded ? "hideSidebar" : "showSidebar")}
        aria-expanded={expanded}
        aria-controls="dashboard-navigation"
        className="size-10 shrink-0 rounded-lg border border-border bg-white text-primary hover:bg-accent/30"
      />

      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <LanguageSwitch variant="light" />
        <Link
          href="/dashboard/profile"
          aria-label={t("openProfile")}
          className="flex min-w-0 items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Avatar size="lg">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="bg-primary font-semibold text-white">
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block max-w-48 truncate text-sm font-semibold text-primary">
              {user.name}
            </span>
            <span className="mt-0.5 block max-w-48 truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </span>
        </Link>
      </div>
    </header>
  )
}
