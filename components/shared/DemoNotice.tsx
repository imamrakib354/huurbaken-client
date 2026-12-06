"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export default function DemoNotice({ type, children, className }: {
  type: "privacy" | "legal"
  children: ReactNode
  className?: string
}) {
  const t = useTranslations("Notices")
  return (
    <Dialog>
      <DialogTrigger type="button" className={className}>{children}</DialogTrigger>
      <DialogContent showCloseButton={false} className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl text-primary">{t(`${type}Title`)}</DialogTitle>
          <DialogDescription className="mt-2 leading-7 whitespace-pre-line">{t(`${type}Text`)}</DialogDescription>
        </DialogHeader>
        <DialogClose render={<Button type="button" className="mt-3 justify-self-end" />}>{t("close")}</DialogClose>
      </DialogContent>
    </Dialog>
  )
}
