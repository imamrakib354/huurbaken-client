"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
import Image from "next/image"
import {
  ArrowLeft,
  Bell,
  Eye,
  EyeOff,
  House,
  Layers,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import LanguageSwitch from "@/components/shared/LanguageSwitch"
import Logo from "@/components/shared/Logo"
import { Link } from "@/i18n/navigation"
import { authClient } from "@/lib/auth-client"

export const inputClassName =
  "h-12 rounded-lg border-border bg-white pl-11 text-foreground placeholder:text-muted-foreground/75 focus-visible:border-primary focus-visible:ring-primary/15"

export function AuthCard({
  mode,
  children,
}: {
  mode: "signIn" | "signUp"
  children: ReactNode
}) {
  const t = useTranslations("Auth")
  const benefits = [
    { icon: House, title: t("submitTitle"), description: t("submitDescription") },
    { icon: Layers, title: t("trackTitle"), description: t("trackDescription") },
    { icon: Bell, title: t("offersTitle"), description: t("offersDescription") },
  ]

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[0.9fr_1fr]">
      <aside className="sticky top-0 hidden h-svh min-h-[720px] overflow-hidden bg-primary lg:block">
        <Image
          src="/images/sign up image.png"
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1024px) 48vw, 1px"
          className="object-cover"
        />
        <div className="relative flex h-full flex-col px-10 py-10 text-white xl:px-14">
          <Logo />
          <div className="my-auto py-14">
            <h2 className="max-w-md font-heading text-4xl leading-[1.15] tracking-tight xl:text-5xl">
              {t(mode === "signUp" ? "signupAsideTitle" : "signinAsideTitle")}
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/85 xl:text-base">
              {t("asideDescription")}
            </p>
            <ul className="mt-10 space-y-6">
              {benefits.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10">
                    <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 max-w-xs text-xs leading-5 text-white/80">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col px-6 py-7 sm:px-10 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            {t("backHome")}
          </Link>
          <LanguageSwitch variant="light" />
        </div>
        <div className="mx-auto my-auto w-full max-w-xl py-10 sm:py-12">
          {children}
        </div>
      </div>
    </main>
  )
}

export function PasswordInput(props: ComponentProps<"input">) {
  const [showPassword, setShowPassword] = useState(false)
  const t = useTranslations("Auth")

  return (
    <div className="relative">
      <LockKeyhole
        className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        {...props}
        type={showPassword ? "text" : "password"}
        className={`${inputClassName} pr-12`}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(showPassword ? "hidePassword" : "showPassword")}
        aria-pressed={showPassword}
        onClick={() => setShowPassword(!showPassword)}
        className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:bg-accent/30 hover:text-primary"
      >
        {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </Button>
    </div>
  )
}

export function GoogleSignInButton({ disabled = false }: { disabled?: boolean }) {
  const [isSigningIn, setIsSigningIn] = useState(false)
  const locale = useLocale()
  const t = useTranslations("Auth")

  async function handleGoogleSignIn() {
    if (isSigningIn) return
    setIsSigningIn(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `/${locale}`,
        newUserCallbackURL: `/${locale}`,
      })
      if (error) {
        toast.error(t("googleError"))
        setIsSigningIn(false)
      }
    } catch {
      toast.error(t("serviceError"))
      setIsSigningIn(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled || isSigningIn}
      onClick={handleGoogleSignIn}
      className="h-12 w-full gap-3 rounded-lg border-border bg-white text-sm font-semibold text-primary hover:bg-accent/20"
    >
      {isSigningIn ? (
        <LoaderCircle
          className="size-5 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
          <path
            fill="#4285F4"
            d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.23c1.89-1.74 2.99-4.3 2.99-7.36Z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.7 0 4.96-.9 6.61-2.41l-3.23-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z"
          />
          <path
            fill="#FBBC05"
            d="M6.41 13.92A6 6 0 0 1 6.1 12c0-.67.11-1.32.31-1.92V7.49H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.51l3.34-2.59Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.96c1.47 0 2.79.5 3.83 1.49l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.93 5.49l3.34 2.59C7.2 7.72 9.4 5.96 12 5.96Z"
          />
        </svg>
      )}
      {t(isSigningIn ? "googleLoading" : "google")}
    </Button>
  )
}
