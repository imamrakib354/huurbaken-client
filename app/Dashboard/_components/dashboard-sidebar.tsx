"use client"

import { useState } from "react"
import {
  Building2,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Plus,
  UserRound,
  Users,
  X,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import Logo from "@/components/shared/Logo"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { authClient } from "@/lib/auth-client"
import type { DashboardUser } from "@/lib/current-user"

const menuButtonClassName =
  "h-11 gap-3 rounded-lg px-3 text-sm text-white/80 hover:bg-white/10 hover:text-white focus-visible:ring-accent data-active:bg-accent data-active:font-semibold data-active:text-primary"

export default function DashboardSidebar({ user }: { user: DashboardUser }) {
  const t = useTranslations("Dashboard")
  const nav = useTranslations("Navigation")
  const pathname = usePathname()
  const router = useRouter()
  const { setOpenMobile } = useSidebar()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const menuItems =
    user.role === "admin"
      ? [
          { label: t("overview"), href: "/dashboard/admin", icon: LayoutDashboard },
          {
            label: t("properties"),
            href: "/dashboard/admin/properties",
            icon: Building2,
          },
          { label: t("users"), href: "/dashboard/admin/users", icon: Users },
        ]
      : [
          { label: t("dashboard"), href: "/dashboard/seller", icon: LayoutDashboard },
          {
            label: t("sellProperty"),
            href: "/dashboard/seller/sell-property",
            icon: Plus,
          },
        ]

  async function handleSignOut() {
    if (isSigningOut) return
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error(nav("signOutError"))
        return
      }

      toast.success(nav("signOutSuccess"))
      setOpenMobile(false)
      router.replace("/")
      router.refresh()
    } catch {
      toast.error(nav("signOutError"))
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <Sidebar
      collapsible="offcanvas"
      aria-label={t("navigation")}
      mobileTitle={t("navigation")}
      mobileDescription={t("mobileDescription")}
    >
      <SidebarHeader className="border-b border-sidebar-border p-5">
        <div className="flex items-center justify-between gap-2">
          <Logo compact />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("hideSidebar")}
            onClick={() => setOpenMobile(false)}
            className="text-white hover:bg-white/10 hover:text-white md:hidden"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
        <div className="mt-6 flex min-w-0 items-center gap-3">
          <Avatar size="lg">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="bg-accent font-semibold text-primary">
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white" title={user.name}>
              {user.name}
            </p>
            <p className="mt-1 text-xs text-accent">
              {t(user.role === "admin" ? "adminRole" : "sellerRole")}
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent id="dashboard-navigation">
        <nav aria-label={t("navigation")}>
          <SidebarGroup className="p-3">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold tracking-widest text-white/50 uppercase">
              {t("mainMenu")}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1">
              {menuItems.map(({ label, href, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    render={<Link href={href} />}
                    isActive={pathname === href}
                    aria-current={pathname === href ? "page" : undefined}
                    onClick={() => setOpenMobile(false)}
                    className={menuButtonClassName}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup className="p-3 pt-5">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold tracking-widest text-white/50 uppercase">
              {t("account")}
            </SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<Link href="/dashboard/profile" />}
                  isActive={pathname === "/dashboard/profile"}
                  aria-current={pathname === "/dashboard/profile" ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                  className={menuButtonClassName}
                >
                  <UserRound aria-hidden="true" />
                  <span>{t("profile")}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="h-11 w-full gap-3 rounded-lg border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
        >
          {isSigningOut ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {nav(isSigningOut ? "signingOut" : "signOut")}
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
