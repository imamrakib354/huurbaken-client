import { CalendarDays, CheckCircle2, Clock3, House, Mail } from "lucide-react"
import { getFormatter, getTranslations } from "next-intl/server"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getMyProfile } from "@/lib/actions/profile"
import { getMyProperties } from "@/lib/actions/properties"
import { requireUser } from "@/lib/current-user"
import type { IUserProfile } from "@/lib/types/user"
import EditProfileDialog from "./_components/edit-profile-dialog"

export default async function ProfilePage() {
  await requireUser()
  const t = await getTranslations("Profile")
  const roles = await getTranslations("Dashboard")
  const format = await getFormatter()
  let profile: IUserProfile | null = null
  try {
    profile = await getMyProfile()
  } catch {
    // A failed request must not appear to be an empty profile.
  }
  let stats: { total: number; pending: number; purchased: number } | null = null
  if (profile?.role === "seller") {
    try {
      const properties = await getMyProperties()
      stats = {
        total: properties.length,
        pending: properties.filter(property => property.status === "pending").length,
        purchased: properties.filter(property => property.status === "purchased").length,
      }
    } catch {
      // Keep unavailable statistics distinct from zero submissions.
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="mb-4 text-xs text-muted-foreground">{t("title")}</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("description")}</p>
      </div>
      {profile ? (
        <section aria-label={t("accountInformation")} className="rounded-xl border border-border bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <Avatar className="size-24 sm:size-28">
              {profile.image && <AvatarImage src={profile.image} alt={profile.name} />}
              <AvatarFallback className="bg-accent/40 text-3xl font-semibold text-primary">
                {profile.name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 sm:py-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-semibold break-words text-primary">{profile.name}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${profile.role === "admin" ? "bg-violet-100 text-violet-800" : "bg-accent/40 text-primary"}`}>
                  {roles(profile.role === "admin" ? "adminRole" : "sellerRole")}
                </span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <p className="flex items-start gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><span className="break-all">{profile.email}</span></p>
                <p className="flex items-start gap-3 text-muted-foreground"><CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />{t("memberSince", { date: format.dateTime(new Date(profile.createdAt), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" }) })}</p>
              </div>
            </div>
            <EditProfileDialog profile={profile} />
          </div>
          {profile.role === "seller" && (stats ? (
            <div className="mt-8 grid gap-5 rounded-xl bg-accent/20 p-5 sm:grid-cols-3 sm:divide-x sm:divide-border">
              {[
                { label: t("totalProperties"), value: stats.total, icon: House },
                { label: t("pending"), value: stats.pending, icon: Clock3 },
                { label: t("purchased"), value: stats.purchased, icon: CheckCircle2 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center justify-center gap-4">
                  <Icon className="size-7 text-primary" strokeWidth={1.5} aria-hidden="true" />
                  <div><p className="text-2xl font-semibold text-primary">{format.number(value)}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>
                </div>
              ))}
            </div>
          ) : <p role="status" className="mt-6 text-sm text-muted-foreground">{t("statsError")}</p>)}
        </section>
      ) : <div role="alert" className="rounded-xl border border-border bg-white p-6"><p className="font-semibold text-primary">{t("loadError")}</p><p className="mt-2 text-sm text-muted-foreground">{t("retryHint")}</p></div>}
    </div>
  )
}
