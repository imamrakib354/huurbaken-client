"use client"

import { useId, useState, type FormEvent } from "react"
import { ChevronDown, LoaderCircle, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { useRouter } from "@/i18n/navigation"
import { updatePropertyStatus } from "@/lib/actions/admin"
import type { IProperty, PropertyStatus, PropertyStatusUpdate } from "@/lib/types/property"
import { propertyStatuses, statusStyles } from "./admin-ui"
import OfferResponseSummary from "@/components/shared/OfferResponseSummary"

export default function PropertyStatusDialog({ property }: { property: IProperty }) {
  const t = useTranslations("AdminStatus")
  const statuses = useTranslations("OwnerOverview.statuses")
  const offers = useTranslations("Offers")
  const id = useId()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<PropertyStatus>(property.status)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const data = new FormData(event.currentTarget)
    const update: PropertyStatusUpdate = {
      status,
      publishOnHomepage: status === "purchased" && data.has("publishOnHomepage"),
    }
    if (status === "offer_made") update.offerPrice = Number(data.get("offerPrice"))
    if (status === "purchased") update.purchasePrice = Number(data.get("purchasePrice"))

    setError("")
    setIsSaving(true)
    try {
      const result = await updatePropertyStatus(property._id, update)
      if (!result.success) {
        setError(t(result.error))
        return
      }
      setOpen(false)
      toast.success(t("saveSuccess"))
      router.refresh()
    } catch {
      setError(t("saveError"))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={value => {
      if (isSaving) return
      setOpen(value)
      setStatus(property.status)
      setError("")
    }}>
      <DialogTrigger render={
        <Button type="button" variant="ghost" title={t("title")} aria-label={t("changeFor", { title: property.title })} className={`h-7 gap-1.5 rounded-full px-3 text-xs font-medium ${statusStyles[property.status].badge}`} />
      }>
        {statuses(property.status)}<ChevronDown className="size-3" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-5 sm:max-w-md sm:p-6">
        <DialogClose render={<Button type="button" variant="ghost" size="icon-sm" aria-label={t("close")} disabled={isSaving} className="absolute top-3 right-3" />}><X aria-hidden="true" /></DialogClose>
        <DialogHeader className="pr-7">
          <DialogTitle className="text-lg font-semibold text-primary">{t("title")}</DialogTitle>
          <DialogDescription className="text-xs leading-5">{t("description", { title: property.title })}</DialogDescription>
        </DialogHeader>
        <OfferResponseSummary property={property} />
        <form method="post" onSubmit={handleSubmit} aria-busy={isSaving}>
          <fieldset disabled={isSaving} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${id}-status`}>{t("status")}</Label>
              <NativeSelect id={`${id}-status`} name="status" value={status} onChange={event => { setStatus(event.target.value as PropertyStatus); setError("") }} required className="w-full [&_select]:h-10 [&_select]:bg-white">
                {propertyStatuses.map(value => <NativeSelectOption key={value} value={value}>{statuses(value)}</NativeSelectOption>)}
              </NativeSelect>
            </div>
            {status === "offer_made" && (
              <div className="space-y-2">
                <Label htmlFor={`${id}-offer`}>{t("offerPrice")} *</Label>
                <Input id={`${id}-offer`} name="offerPrice" type="number" min="0.01" step="0.01" required defaultValue={property.offerPrice ?? ""} className="h-10 bg-white" />
                <p className="text-xs leading-5 text-muted-foreground">{offers("adminHint")}</p>
              </div>
            )}
            {status === "purchased" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor={`${id}-purchase`}>{t("purchasePrice")} *</Label>
                  <Input id={`${id}-purchase`} name="purchasePrice" type="number" min="0.01" step="0.01" required defaultValue={property.purchasePrice ?? ""} className="h-10 bg-white" />
                  <p className="text-xs leading-5 text-muted-foreground">{t("purchaseDateHint")}</p>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-border bg-accent/10 p-3">
                  <input id={`${id}-publish`} name="publishOnHomepage" type="checkbox" defaultChecked={property.publishOnHomepage} className="mt-0.5 size-4 shrink-0 accent-primary" />
                  <div>
                    <Label htmlFor={`${id}-publish`}>{t("publish")}</Label>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{t("publishHint")}</p>
                  </div>
                </div>
              </>
            )}
            <p className="text-xs leading-5 text-muted-foreground">{t("ownerHint")}</p>
          </fieldset>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          <DialogFooter className="mx-0 mt-6 mb-0 border-0 bg-transparent p-0">
            <DialogClose render={<Button type="button" variant="outline" disabled={isSaving} className="h-10 bg-white px-4" />}>{t("cancel")}</DialogClose>
            <Button type="submit" disabled={isSaving} className="h-10 px-4">{isSaving && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{t(isSaving ? "saving" : "save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
