"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight, LoaderCircle, Mail } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import {
  AuthCard,
  GoogleSignInButton,
  inputClassName,
  PasswordInput,
} from "../_components/auth-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Link, useRouter } from "@/i18n/navigation"
import { authClient } from "@/lib/auth-client"

export default function SignInPage() {
  const t = useTranslations("Auth")
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleEmailSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")

    if (!email || !password) {
      toast.error(t("requiredError"))
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error } = await authClient.signIn.email({ email, password })
      if (error || !data) {
        toast.error(t("signInError"))
        return
      }

      toast.success(t("signInSuccess"))
      form.reset()
      router.replace("/")
      router.refresh()
    } catch {
      toast.error(t("serviceError"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard mode="signIn">
      <h1 className="font-heading text-4xl leading-tight tracking-tight text-primary sm:text-5xl">
        {t("signinTitle")}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {t("signinDescription")}
      </p>

      <form method="post" onSubmit={handleEmailSignIn} aria-busy={isSubmitting} className="mt-8">
        <fieldset disabled={isSubmitting} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="signin-email" className="text-sm font-medium">
              {t("email")}
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="signin-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                required
                className={inputClassName}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="signin-password" className="text-sm font-medium">
              {t("password")}
            </Label>
            <PasswordInput
              id="signin-password"
              name="password"
              autoComplete="current-password"
              placeholder={t("signinPasswordPlaceholder")}
              required
            />
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full gap-3 rounded-lg bg-primary text-sm font-semibold text-white hover:bg-[#172E2B]"
          >
            {t(isSubmitting ? "signingIn" : "signIn")}
            {isSubmitting ? (
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-4" aria-hidden="true" />
            )}
          </Button>
        </fieldset>
      </form>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">{t("orContinue")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleSignInButton disabled={isSubmitting} />
      <p className="mt-6 rounded-lg bg-accent/30 px-4 py-4 text-center text-sm leading-6 text-primary">
        {t("newHere")}{" "}
        <Link href="/sign-up" className="font-semibold underline underline-offset-4">
          {t("createAccount")}
        </Link>
      </p>
    </AuthCard>
  )
}
