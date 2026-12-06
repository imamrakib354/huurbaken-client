"use client"

import { useState } from "react"
import {
  ChevronDown,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { authClient, useSession } from "@/lib/auth-client"
import LanguageSwitch from "./LanguageSwitch"
import Logo from "./Logo"

export default function Navbar() {
  const t = useTranslations("Navigation")
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user
  const [open, setOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const links = [
    { href: "/", label: t("home") },
    { href: "/how-it-works", label: t("howItWorks") },
    { href: "/about", label: t("about") },
  ]

  async function handleSignOut() {
    if (isSigningOut) return
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error(t("signOutError"))
        return
      }

      toast.success(t("signOutSuccess"))
      setOpen(false)
      router.replace("/")
      router.refresh()
    } catch {
      toast.error(t("signOutError"))
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-primary shadow-sm">
      <div className="mx-auto max-w-7xl px-4 text-white sm:px-6 lg:px-7">
        <div className="flex min-h-20 items-center justify-between gap-2 sm:gap-3 lg:grid lg:grid-cols-[auto_1fr_auto]">
          <Logo compact />
          <nav
            aria-label={t("menuTitle")}
            className="hidden items-center gap-1 justify-self-center lg:flex xl:gap-2"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${pathname === link.href ? "bg-accent text-primary" : "text-white/85 hover:bg-white/10 hover:text-white"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2 lg:gap-4">
            <div className="hidden lg:block">
              <LanguageSwitch variant="navbar" />
            </div>
            <span aria-hidden="true" className="hidden h-7 w-px bg-white/20 lg:block" />

            {isPending ? (
              <Skeleton
                aria-label={t("checkingAccount")}
                className="size-10 rounded-full bg-white/15 motion-reduce:animate-none"
              />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("accountMenu", { name: user.name })}
                  className="group flex cursor-pointer items-center gap-2 rounded-full p-1 transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Avatar size="lg">
                    {user.image && <AvatarImage src={user.image} alt={user.name} />}
                    <AvatarFallback className="bg-accent text-base font-semibold text-primary">
                      {user.name.trim().charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown
                    className="hidden size-4 text-white/85 transition-transform group-aria-expanded:rotate-180 sm:block"
                    aria-hidden="true"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={12}
                  className="w-56 rounded-xl border border-border bg-white p-2 text-primary shadow-xl shadow-primary/10 ring-0 data-closed:hidden"
                >
                  <DropdownMenuItem
                    render={<Link href="/dashboard" />}
                    onClick={() => setOpen(false)}
                    className="cursor-pointer gap-3 rounded-lg bg-accent/20 px-3 py-3 font-semibold text-primary focus:bg-accent/40 data-highlighted:bg-accent/40"
                  >
                    <LayoutDashboard aria-hidden="true" />
                    {t("dashboard")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    closeOnClick={false}
                    className="mt-1 cursor-pointer gap-3 rounded-lg px-3 py-3 font-semibold text-primary focus:bg-accent/30 data-highlighted:bg-accent/30"
                  >
                    {isSigningOut ? (
                      <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    ) : (
                      <LogOut aria-hidden="true" />
                    )}
                    {t(isSigningOut ? "signingOut" : "signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  href="/sign-in"
                  className="rounded-lg border border-white/35 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {t("signIn")}
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-lg border border-accent bg-accent px-4 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:border-white hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {t("signUp")}
                </Link>
              </div>
            )}

            <button
              type="button"
              aria-label={t(open ? "closeMenu" : "menu")}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen(!open)}
              className="rounded-md p-2 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="mobile-navigation"
            aria-label={t("menuTitle")}
            className="flex flex-col gap-1 border-t border-white/15 pt-3 pb-5 lg:hidden"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${pathname === link.href ? "bg-accent text-primary" : "text-white/85 hover:bg-white/10"}`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex items-center justify-between border-t border-white/15 px-1 pt-4">
              <span className="text-xs text-white/70">{t("language")}</span>
              <LanguageSwitch variant="navbar" />
            </div>
            {!isPending && !user && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link
                  href="/sign-in"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-white/35 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-white/10"
                >
                  {t("signIn")}
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-accent px-4 py-3 text-center text-sm font-semibold text-primary hover:bg-white"
                >
                  {t("signUp")}
                </Link>
              </div>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}
