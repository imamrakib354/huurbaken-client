"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight, LoaderCircle, Mail, UserRound } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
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
import DemoNotice from "@/components/shared/DemoNotice"

export default function SignUpPage() {
  const t = useTranslations("Auth")
  const locale = useLocale()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleEmailSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get("name") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const confirmPassword = String(formData.get("confirmPassword") ?? "")

    if (
      !name || !email || !password || !confirmPassword || !formData.has("privacy")
    ) {
      toast.error(t("requiredError"))
      return
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      toast.error(t("passwordHint"))
      return
    }
    if (password !== confirmPassword) {
      toast.error(t("passwordMismatch"))
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: `/${locale}`,
      })
      if (error || !data) {
        toast.error(t("signUpError"))
        return
      }

      toast.success(t("signUpSuccess"))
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
    <AuthCard mode="signUp">
      <h1 className="font-heading text-4xl leading-tight tracking-tight text-primary sm:text-5xl">
        {t("signupTitle")}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {t("signupDescription")}
      </p>

      <form method="post" onSubmit={handleEmailSignUp} aria-busy={isSubmitting} className="mt-8">
        <fieldset disabled={isSubmitting} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="signup-name" className="text-sm font-medium">
              {t("name")}
            </Label>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="signup-name"
                name="name"
                autoComplete="name"
                placeholder={t("namePlaceholder")}
                maxLength={100}
                required
                className={inputClassName}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="signup-email" className="text-sm font-medium">
              {t("email")}
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                required
                className={inputClassName}
              />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="signup-password" className="text-sm font-medium">
                {t("password")}
              </Label>
              <PasswordInput
                id="signup-password"
                name="password"
                autoComplete="new-password"
                placeholder={t("passwordPlaceholder")}
                minLength={8}
                maxLength={128}
                aria-describedby="password-hint"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-confirm-password" className="text-sm font-medium">
                {t("confirmPassword")}
              </Label>
              <PasswordInput
                id="signup-confirm-password"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder={t("confirmPlaceholder")}
                minLength={8}
                maxLength={128}
                required
              />
            </div>
          </div>
          <p id="password-hint" className="text-xs leading-5 text-muted-foreground">
            {t("passwordHint")}
          </p>
          <div className="flex items-start gap-3">
            <input
              id="signup-privacy"
              name="privacy"
              type="checkbox"
              required
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <label htmlFor="signup-privacy" className="text-xs leading-6 text-muted-foreground">
              {t.rich("privacyAcknowledgment", {
                privacy: (chunks) => <DemoNotice type="privacy" className="text-primary underline underline-offset-2">{chunks}</DemoNotice>,
                legal: (chunks) => <DemoNotice type="legal" className="text-primary underline underline-offset-2">{chunks}</DemoNotice>,
              })}
            </label>
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full gap-3 rounded-lg bg-primary text-sm font-semibold text-white hover:bg-[#172E2B]"
          >
            {t(isSubmitting ? "creatingAccount" : "createAccount")}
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
        {t("alreadyRegistered")}{" "}
        <Link href="/sign-in" className="font-semibold underline underline-offset-4">
          {t("signIn")}
        </Link>
      </p>
    </AuthCard>
  )
}
