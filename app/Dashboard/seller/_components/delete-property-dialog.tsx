"use client"

import { useState } from "react"
import { LoaderCircle, Trash2, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useRouter } from "@/i18n/navigation"
import { deleteProperty } from "@/lib/actions/properties"
import type { IProperty } from "@/lib/types/property"

export default function DeletePropertyDialog({ property, iconOnly = false, fromDetails = false }: {
  property: IProperty
  iconOnly?: boolean
  fromDetails?: boolean
}) {
  const t = useTranslations("PropertyDetails")
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState("")
  const editable = property.status === "pending"

  async function handleDelete() {
    if (isDeleting || !editable) return
    setIsDeleting(true)
    setError("")
    try {
      const result = await deleteProperty(property._id)
      if (!result.success) {
        setError(t(result.error))
        return
      }
      toast.success(t("deleteSuccess"))
      setOpen(false)
      if (fromDetails) router.replace("/dashboard/seller")
      router.refresh()
    } catch {
      setError(t("deleteError"))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={value => {
      if (!isDeleting) {
        setOpen(value)
        setError("")
      }
    }}>
      <AlertDialogTrigger render={
        <Button type="button" variant={iconOnly ? "ghost" : "outline"} size={iconOnly ? "icon-sm" : "default"} disabled={!editable} title={t(editable ? "delete" : "pendingOnly")} aria-label={t("delete")} className={iconOnly ? "rounded-md bg-red-50 text-red-600 hover:bg-red-100" : "h-10 gap-2 border-red-200 bg-white px-4 text-red-600 hover:bg-red-50 hover:text-red-700"} />
      }>
        <Trash2 aria-hidden="true" />{!iconOnly && t("delete")}
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[calc(100%-2rem)] bg-white p-5 sm:p-6">
        <AlertDialogCancel aria-label={t("close")} variant="ghost" size="icon-sm" disabled={isDeleting} className="absolute top-2 right-2"><X aria-hidden="true" /></AlertDialogCancel>
        <AlertDialogHeader className="items-start text-left">
          <AlertDialogTitle className="flex items-center gap-3 pr-5 text-lg font-semibold text-primary">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600"><Trash2 className="size-5" aria-hidden="true" /></span>
            {t("deleteTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-3 text-left text-sm leading-6">
            {t.rich("deleteConfirm", { title: property.title, strong: chunks => <strong className="font-semibold text-foreground">{chunks}</strong> })}
            <span className="mt-1 block">{t("cannotUndo")}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {!editable && <p role="alert" className="text-sm text-destructive">{t("pendingOnly")}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter className="mx-0 mt-3 mb-0 border-0 bg-transparent p-0">
          <AlertDialogCancel disabled={isDeleting} className="h-10 bg-white px-4">{t("cancel")}</AlertDialogCancel>
          <Button type="button" onClick={handleDelete} disabled={isDeleting || !editable} className="h-10 bg-red-600 px-4 text-white hover:bg-red-700">
            {isDeleting && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            {t(isDeleting ? "deleting" : "deleteTitle")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
