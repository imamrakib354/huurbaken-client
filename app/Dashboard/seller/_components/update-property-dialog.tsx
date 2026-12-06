"use client"

import { useId, useState, type FormEvent } from "react"
import { LoaderCircle, Pencil, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "@/i18n/navigation"
import { updateProperty } from "@/lib/actions/properties"
import type { IProperty, PropertyFormData, PropertyType, RentalStatus } from "@/lib/types/property"

const inputClassName = "h-10 bg-white"
const selectClassName = "w-full [&_select]:h-10 [&_select]:bg-white"

export default function UpdatePropertyDialog({ property, iconOnly = false }: { property: IProperty; iconOnly?: boolean }) {
  const t = useTranslations("PropertyDetails")
  const fields = useTranslations("PropertyForm")
  const id = useId()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const editable = property.status === "pending"

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || !editable) return
    const data = new FormData(event.currentTarget)
    const monthlyIncome = String(data.get("monthlyRentalIncome") ?? "")
    const expectedPrice = String(data.get("expectedPrice") ?? "")
    const values: Partial<PropertyFormData> = {
      title: String(data.get("title") ?? "").trim(),
      propertyType: String(data.get("propertyType")) as PropertyType,
      city: String(data.get("city") ?? "").trim(),
      postalCode: String(data.get("postalCode") ?? "").trim(),
      address: String(data.get("address") ?? "").trim(),
      propertySize: Number(data.get("propertySize")),
      numberOfUnits: Number(data.get("numberOfUnits")),
      rentalStatus: String(data.get("rentalStatus")) as RentalStatus,
      monthlyRentalIncome: monthlyIncome ? Number(monthlyIncome) : undefined,
      expectedPrice: expectedPrice ? Number(expectedPrice) : undefined,
      description: String(data.get("description") ?? "").trim(),
      ownerName: String(data.get("ownerName") ?? "").trim(),
      ownerEmail: String(data.get("ownerEmail") ?? "").trim(),
      ownerPhone: String(data.get("ownerPhone") ?? "").trim(),
      image: String(data.get("image") ?? "").trim() || undefined,
    }

    setError("")
    setIsSubmitting(true)
    try {
      const result = await updateProperty(property._id, values)
      if (!result.success) {
        setError(t(result.error))
        return
      }
      toast.success(t("updateSuccess"))
      setOpen(false)
      router.refresh()
    } catch {
      setError(t("updateError"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={value => {
      if (!isSubmitting) {
        setOpen(value)
        setError("")
      }
    }}>
      <DialogTrigger render={
        <Button type="button" variant={iconOnly ? "ghost" : "outline"} size={iconOnly ? "icon-sm" : "default"} disabled={!editable} title={t(editable ? "update" : "pendingOnly")} aria-label={t("update")} className={iconOnly ? "rounded-md bg-background text-primary hover:bg-accent/30" : "h-10 gap-2 border-primary/30 bg-white px-4 text-primary"} />
      }>
        <Pencil aria-hidden="true" />{!iconOnly && t("update")}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-5 sm:max-w-xl sm:p-6">
        <DialogClose render={<Button type="button" variant="ghost" size="icon-sm" disabled={isSubmitting} aria-label={t("close")} className="absolute top-3 right-3" />}><X aria-hidden="true" /></DialogClose>
        <DialogHeader className="pr-7">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-primary"><Pencil className="size-4" aria-hidden="true" />{t("updateTitle")}</DialogTitle>
          <DialogDescription className="text-xs leading-5">{t("updateDescription")}</DialogDescription>
        </DialogHeader>
        <form method="post" onSubmit={handleSubmit} aria-busy={isSubmitting}>
          <fieldset disabled={isSubmitting || !editable} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-title`}>{fields("title")} *</Label>
              <Input id={`${id}-title`} name="title" defaultValue={property.title} required maxLength={200} className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-type`}>{fields("type")} *</Label>
              <NativeSelect id={`${id}-type`} name="propertyType" defaultValue={property.propertyType} required className={selectClassName}>
                <NativeSelectOption value="apartment">{fields("apartment")}</NativeSelectOption>
                <NativeSelectOption value="house">{fields("house")}</NativeSelectOption>
                <NativeSelectOption value="residential_building">{fields("building")}</NativeSelectOption>
                <NativeSelectOption value="portfolio">{fields("portfolio")}</NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-city`}>{fields("city")} *</Label>
              <Input id={`${id}-city`} name="city" defaultValue={property.city} required maxLength={120} className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-postal`}>{fields("postalCode")} *</Label>
              <Input id={`${id}-postal`} name="postalCode" defaultValue={property.postalCode} required maxLength={20} className={inputClassName} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${id}-address`}>{fields("address")}</Label>
              <Input id={`${id}-address`} name="address" defaultValue={property.address ?? ""} maxLength={300} className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-size`}>{fields("size")} *</Label>
              <Input id={`${id}-size`} name="propertySize" type="number" min="0.01" step="0.01" defaultValue={property.propertySize} required className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-units`}>{fields("units")} *</Label>
              <Input id={`${id}-units`} name="numberOfUnits" type="number" min={1} step={1} defaultValue={property.numberOfUnits} required className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-rental`}>{fields("rentalStatus")} *</Label>
              <NativeSelect id={`${id}-rental`} name="rentalStatus" defaultValue={property.rentalStatus} required className={selectClassName}>
                <NativeSelectOption value="fully_rented">{fields("fullyRented")}</NativeSelectOption>
                <NativeSelectOption value="partially_rented">{fields("partiallyRented")}</NativeSelectOption>
                <NativeSelectOption value="vacant">{fields("vacant")}</NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-income`}>{t("monthlyIncome")}</Label>
              <Input id={`${id}-income`} name="monthlyRentalIncome" type="number" min={0} step="0.01" defaultValue={property.monthlyRentalIncome ?? ""} required={property.monthlyRentalIncome != null} className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-price`}>{t("expectedPrice")}</Label>
              <Input id={`${id}-price`} name="expectedPrice" type="number" min="0.01" step="0.01" defaultValue={property.expectedPrice ?? ""} required={property.expectedPrice != null} className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-image`}>{fields("imageUrl")}</Label>
              <Input id={`${id}-image`} name="image" type="url" pattern="https?://.*" maxLength={2048} defaultValue={property.image ?? ""} required={!!property.image} className={inputClassName} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${id}-description`}>{t("description")} *</Label>
              <Textarea id={`${id}-description`} name="description" defaultValue={property.description} maxLength={10000} required className="min-h-24 resize-y bg-white" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-name`}>{fields("ownerName")} *</Label>
              <Input id={`${id}-name`} name="ownerName" defaultValue={property.ownerName} required maxLength={150} className={inputClassName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-email`}>{fields("email")} *</Label>
              <Input id={`${id}-email`} name="ownerEmail" type="email" defaultValue={property.ownerEmail} required maxLength={254} className={inputClassName} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${id}-phone`}>{fields("phone")}</Label>
              <Input id={`${id}-phone`} name="ownerPhone" type="tel" defaultValue={property.ownerPhone ?? ""} maxLength={40} className={inputClassName} />
            </div>
          </fieldset>
          {!editable && <p role="alert" className="mt-4 text-sm text-destructive">{t("pendingOnly")}</p>}
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          <DialogFooter className="mx-0 mt-6 mb-0 border-0 bg-transparent p-0">
            <DialogClose render={<Button type="button" variant="outline" disabled={isSubmitting} className="h-10 bg-white px-5" />}>{t("cancel")}</DialogClose>
            <Button type="submit" disabled={isSubmitting || !editable} className="h-10 px-5">
              {isSubmitting && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
              {t(isSubmitting ? "saving" : "saveChanges")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
