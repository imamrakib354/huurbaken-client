"use client"

import { useId, useState, type FormEvent } from "react"
import { ArrowLeftRight, Check, ChevronDown, LoaderCircle, RefreshCw, X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { toast } from "react-toastify"

import OfferResponseSummary from "@/components/shared/OfferResponseSummary"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "@/i18n/navigation"
import { getProperty, respondToOffer } from "@/lib/actions/properties"
import type { IProperty, OfferResponseAction, OfferResponseRequest } from "@/lib/types/property"

export default function OfferResponseDialog({ property }: { property: IProperty }) {
  const t = useTranslations("Offers")
  const labels = useTranslations("OwnerOverview.statuses")
  const format = useFormatter()
  const router = useRouter()
  const id = useId()
  const [open, setOpen] = useState(false)
  // Freeze the amount and version being reviewed; do not silently accept a newer offer.
  const [offer, setOffer] = useState(property)
  const [action, setAction] = useState<OfferResponseAction | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState("")
  const busy = isSaving || isRefreshing
  const hasPrice = typeof offer.offerPrice === "number" && Number.isFinite(offer.offerPrice) && offer.offerPrice > 0
  const hasVersion = typeof offer.offerVersion === "number" && Number.isInteger(offer.offerVersion) && offer.offerVersion > 0
  const answered = !!offer.offerResponse && offer.offerResponse !== "pending"
  const hasPendingOffer = offer.status === "offer_made" && hasPrice && hasVersion &&
    offer.offerResponse === "pending"
  const canRespond = hasPendingOffer && (!error || error === "invalidCounteroffer")
  const price = hasPrice
    ? format.number(offer.offerPrice as number, { style: "currency", currency: "EUR", maximumFractionDigits: 2 })
    : "—"
  const triggerResponse = property.offerResponse
  const triggerLabel = triggerResponse && triggerResponse !== "pending"
    ? t(`responses.${triggerResponse}`)
    : labels("offer_made")

  async function refreshOffer() {
    if (busy) return
    setIsRefreshing(true)
    setAction(null)
    try {
      const latest = await getProperty(property._id)
      if (!latest) {
        setError("unavailable")
        return
      }
      setOffer(latest)
      setError("")
      router.refresh()
    } catch {
      setError("refreshError")
    } finally {
      setIsRefreshing(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !canRespond || !action || !offer.offerVersion) return
    const data = new FormData(event.currentTarget)
    const reply: OfferResponseRequest = action === "counter"
      ? { action, offerVersion: offer.offerVersion, counterOfferPrice: Number(data.get("counterOfferPrice")) }
      : { action, offerVersion: offer.offerVersion }
    if (reply.action === "counter" && (!Number.isFinite(reply.counterOfferPrice) || reply.counterOfferPrice <= 0)) {
      setError("invalidCounteroffer")
      return
    }

    setError("")
    setIsSaving(true)
    try {
      const result = await respondToOffer(offer._id, reply)
      if (!result.success) {
        setError(result.error)
        return
      }
      setOffer(result.property)
      setAction(null)
      toast.success(t("saveSuccess"))
      router.refresh()
    } catch {
      setError("saveError")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={value => {
      if (busy) return
      setOpen(value)
      setOffer(property)
      setAction(null)
      setError("")
    }}>
      <DialogTrigger render={
        <Button type="button" variant="ghost" title={t("title")} aria-label={t("viewFor", { title: property.title })} className="h-auto min-h-7 w-fit gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100" />
      }>
        {triggerLabel}<ChevronDown className="size-3" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-5 sm:max-w-lg sm:p-6">
        <DialogClose render={<Button type="button" variant="ghost" size="icon-sm" disabled={busy} aria-label={t("close")} className="absolute top-3 right-3" />}><X aria-hidden="true" /></DialogClose>
        <DialogHeader className="pr-7">
          <DialogTitle className="text-xl font-semibold text-primary">{t("title")}</DialogTitle>
          <DialogDescription className="text-sm leading-6">{t("description", { title: offer.title })}</DialogDescription>
        </DialogHeader>
        <div className="rounded-xl border border-border bg-accent/20 p-5">
          <p className="text-xs font-medium text-muted-foreground">{t("priceLabel")}</p>
          <p className="mt-2 text-3xl font-semibold break-words text-primary" data-slot="offer-price">{price}</p>
          {!hasPrice && <p className="mt-2 text-xs text-muted-foreground">{t("priceMissing")}</p>}
        </div>
        <OfferResponseSummary property={offer} />
        {offer.status !== "offer_made" ? (
          <p className="text-sm text-muted-foreground">{t("inactive")}</p>
        ) : answered ? (
          <p className="text-sm leading-6 text-muted-foreground">{t("completed")}</p>
        ) : (
          <>
            {!hasPendingOffer && (
              <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900">{t("notReady")}</p>
            )}
            {action ? (
              <form method="post" onSubmit={handleSubmit} aria-busy={busy}>
                <fieldset disabled={busy || !canRespond} className="space-y-4">
                  <p className="text-sm leading-6 text-primary">{t(`confirmation.${action}`, { price })}</p>
                  {action === "counter" && (
                    <div className="space-y-2">
                      <Label htmlFor={`${id}-counter`}>{t("counterAmount")} *</Label>
                      <Input id={`${id}-counter`} name="counterOfferPrice" type="number" min="0.01" step="0.01" required className="h-11 bg-white" />
                      <p className="text-xs leading-5 text-muted-foreground">{t("counterHint")}</p>
                    </div>
                  )}
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => { setAction(null); if (error === "invalidCounteroffer") setError("") }} className="h-10 bg-white px-4">{t("back")}</Button>
                    <Button type="submit" className={`h-10 px-4 ${action === "reject" ? "bg-red-600 text-white hover:bg-red-700" : ""}`}>
                      {isSaving && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                      {isSaving ? t("sending") : t(`confirm.${action}`)}
                    </Button>
                  </div>
                </fieldset>
              </form>
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <Button type="button" disabled={busy || !canRespond} onClick={() => setAction("accept")} className="h-10"><Check aria-hidden="true" />{t("accept")}</Button>
                <Button type="button" variant="outline" disabled={busy || !canRespond} onClick={() => setAction("reject")} className="h-10 border-red-200 bg-white text-red-700 hover:bg-red-50"><X aria-hidden="true" />{t("reject")}</Button>
                <Button type="button" variant="outline" disabled={busy || !canRespond} onClick={() => setAction("counter")} className="h-10 bg-white text-primary"><ArrowLeftRight aria-hidden="true" />{t("counter")}</Button>
              </div>
            )}
          </>
        )}
        {error && <p role="alert" className="text-sm leading-6 text-destructive">{t(error)}</p>}
        <p className="text-xs leading-5 text-muted-foreground">{t("demoNote")}</p>
        <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
          <Button type="button" variant="ghost" disabled={busy} onClick={refreshOffer} className="h-10 gap-2 px-3 text-primary">
            <RefreshCw className={isRefreshing ? "animate-spin motion-reduce:animate-none" : ""} aria-hidden="true" />{t(isRefreshing ? "refreshing" : "refresh")}
          </Button>
          <DialogClose render={<Button type="button" variant="outline" disabled={busy} className="h-10 bg-white px-4" />}>{t("close")}</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
