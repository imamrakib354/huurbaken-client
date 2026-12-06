"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import { ArrowRight, ImageIcon, Link2, LoaderCircle, ShieldCheck, Upload } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import DemoNotice from "@/components/shared/DemoNotice"
import { createProperty } from "@/lib/actions/properties"
import { uploadImage } from "@/lib/actions/uploadImage"
import type { PropertyFormData, PropertyType, RentalStatus } from "@/lib/types/property"

const inputClassName =
  "h-11 border-border bg-[#FAFBF8] focus-visible:border-primary focus-visible:ring-primary/15"
const selectClassName =
  "w-full [&_select]:h-11 [&_select]:border-border [&_select]:bg-[#FAFBF8] [&_select]:focus-visible:border-primary [&_select]:focus-visible:ring-primary/15"
const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"]
const maximumFileSize = 4 * 1024 * 1024

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

export default function PropertyForm({
  user,
}: {
  user: { name: string; email: string }
}) {
  const t = useTranslations("PropertyForm")
  const [imageMethod, setImageMethod] = useState<"url" | "upload">("url")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function selectImage(file: File | undefined) {
    if (!file) return
    if (!acceptedImageTypes.includes(file.type)) {
      toast.error(t("imageTypeError"))
      return
    }
    if (file.size === 0 || file.size > maximumFileSize) {
      toast.error(t("imageSizeError"))
      return
    }
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const monthlyRent = String(formData.get("monthlyRentalIncome") ?? "")
    const expectedPrice = String(formData.get("expectedPrice") ?? "")
    const property: PropertyFormData = {
      title: String(formData.get("title") ?? "").trim(),
      propertyType: String(formData.get("propertyType") ?? "") as PropertyType,
      city: String(formData.get("city") ?? "").trim(),
      postalCode: String(formData.get("postalCode") ?? "").trim(),
      propertySize: Number(formData.get("propertySize")),
      numberOfUnits: Number(formData.get("numberOfUnits")),
      rentalStatus: String(formData.get("rentalStatus") ?? "") as RentalStatus,
      monthlyRentalIncome: monthlyRent ? Number(monthlyRent) : undefined,
      expectedPrice: expectedPrice ? Number(expectedPrice) : undefined,
      description: String(formData.get("description") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim() || undefined,
      ownerName: String(formData.get("ownerName") ?? "").trim(),
      ownerEmail: String(formData.get("ownerEmail") ?? "").trim(),
      ownerPhone: String(formData.get("ownerPhone") ?? "").trim() || undefined,
      privacyAcknowledged: formData.has("privacy"),
    }

    if (
      !property.title || !property.propertyType || !property.city ||
      !property.ownerName || !property.ownerEmail || !property.description ||
      !property.rentalStatus || !property.privacyAcknowledged
    ) {
      toast.error(t("requiredError"))
      return
    }
    if (
      !Number.isFinite(property.propertySize) || property.propertySize <= 0 ||
      !Number.isInteger(property.numberOfUnits) || property.numberOfUnits < 1
    ) {
      toast.error(t("numberError"))
      return
    }

    const image = imageMethod === "upload"
      ? imageFile
      : String(formData.get("image") ?? "").trim()

    if (typeof image === "string" && image && !isValidImageUrl(image)) {
      toast.error(t("imageUrlError"))
      return
    }

    setIsSubmitting(true)
    try {
      if (image) property.image = await uploadImage(image)
      await createProperty(property)

      toast.success(t("success"))
      form.reset()
      setImageFile(null)
      setPreview("")
      setImageMethod("url")
    } catch {
      toast.error(t("submitError"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl rounded-xl border border-border bg-white p-5 shadow-sm sm:p-8 lg:p-10">
      <h1 className="font-heading text-3xl leading-tight tracking-tight text-primary sm:text-4xl">
        {t("heading")}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">{t("requiredNote")}</p>

      <form method="post" onSubmit={handleSubmit} aria-busy={isSubmitting} className="mt-8">
        <fieldset disabled={isSubmitting} className="space-y-8">
          <fieldset>
            <legend className="mb-5 flex w-full items-center gap-3">
              <span className="rounded-md bg-accent/50 px-3 py-1 text-sm font-semibold text-primary">01</span>
              <span className="font-heading text-xl text-primary sm:text-2xl">{t("propertyDetails")}</span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </legend>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="property-title">{t("title")} <span className="text-destructive">*</span></Label>
                <Input id="property-title" name="title" placeholder={t("titlePlaceholder")} maxLength={200} required className={inputClassName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-type">{t("type")} <span className="text-destructive">*</span></Label>
                <NativeSelect id="property-type" name="propertyType" defaultValue="" required className={selectClassName}>
                  <NativeSelectOption value="" disabled>{t("typePlaceholder")}</NativeSelectOption>
                  <NativeSelectOption value="apartment">{t("apartment")}</NativeSelectOption>
                  <NativeSelectOption value="house">{t("house")}</NativeSelectOption>
                  <NativeSelectOption value="residential_building">{t("building")}</NativeSelectOption>
                  <NativeSelectOption value="portfolio">{t("portfolio")}</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-city">{t("city")} <span className="text-destructive">*</span></Label>
                <Input id="property-city" name="city" placeholder={t("cityPlaceholder")} maxLength={120} required className={inputClassName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-postal-code">{t("postalCode")} <span className="text-destructive">*</span></Label>
                <Input id="property-postal-code" name="postalCode" maxLength={20} placeholder="10115" required className={inputClassName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-size">{t("size")} <span className="text-destructive">*</span></Label>
                <Input id="property-size" name="propertySize" type="number" min="0.01" step="0.01" placeholder="420" required className={inputClassName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-units">{t("units")} <span className="text-destructive">*</span></Label>
                <Input id="property-units" name="numberOfUnits" type="number" min={1} step={1} placeholder="6" required className={inputClassName} />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="property-address">{t("address")}</Label>
                <Input id="property-address" name="address" maxLength={300} autoComplete="street-address" placeholder={t("addressPlaceholder")} className={inputClassName} />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-5 flex w-full items-center gap-3">
              <span className="rounded-md bg-accent/50 px-3 py-1 text-sm font-semibold text-primary">02</span>
              <span className="font-heading text-xl text-primary sm:text-2xl">{t("rentalDetails")}</span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </legend>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rental-status">{t("rentalStatus")} <span className="text-destructive">*</span></Label>
                <NativeSelect id="rental-status" name="rentalStatus" defaultValue="" required className={selectClassName}>
                  <NativeSelectOption value="" disabled>{t("rentalPlaceholder")}</NativeSelectOption>
                  <NativeSelectOption value="fully_rented">{t("fullyRented")}</NativeSelectOption>
                  <NativeSelectOption value="partially_rented">{t("partiallyRented")}</NativeSelectOption>
                  <NativeSelectOption value="vacant">{t("vacant")}</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthly-income">{t("monthlyIncome")}</Label>
                <Input id="monthly-income" name="monthlyRentalIncome" type="number" min={0} step="0.01" placeholder="4500" className={inputClassName} />
              </div>
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="expected-price">{t("expectedPrice")}</Label>
                  <Input id="expected-price" name="expectedPrice" type="number" min="0.01" step="0.01" placeholder="850000" className={inputClassName} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property-description">{t("description")} <span className="text-destructive">*</span></Label>
                  <Textarea id="property-description" name="description" placeholder={t("descriptionPlaceholder")} required maxLength={10000} className="min-h-36 resize-y border-border bg-[#FAFBF8] focus-visible:border-primary focus-visible:ring-primary/15" />
                </div>
              </div>
              <div className="space-y-3">
                <Label>{t("image")}</Label>
                <div role="group" aria-label={t("imageMethod")} className="grid grid-cols-2 rounded-lg border border-border bg-[#FAFBF8] p-1">
                  <Button type="button" variant="ghost" aria-pressed={imageMethod === "url"} onClick={() => { setImageMethod("url"); setImageFile(null); setPreview("") }} className={`h-10 gap-2 rounded-md px-2 text-xs [&_svg]:hidden xl:[&_svg]:block ${imageMethod === "url" ? "bg-accent/50 text-primary" : "text-muted-foreground"}`}>
                    <Link2 aria-hidden="true" />{t("imageUrl")}
                  </Button>
                  <Button type="button" variant="ghost" aria-pressed={imageMethod === "upload"} onClick={() => { setImageMethod("upload"); setImageFile(null); setPreview("") }} className={`h-10 gap-2 rounded-md px-2 text-xs [&_svg]:hidden xl:[&_svg]:block ${imageMethod === "upload" ? "bg-accent/50 text-primary" : "text-muted-foreground"}`}>
                    <Upload aria-hidden="true" />{t("uploadImage")}
                  </Button>
                </div>
                {imageMethod === "url" ? (
                  <Input
                    name="image"
                    type="url"
                    aria-label={t("imageUrl")}
                    placeholder="https://example.com/property.jpg"
                    onBlur={(event) => {
                      const value = event.currentTarget.value.trim()
                      setPreview(isValidImageUrl(value) ? value : "")
                    }}
                    className={inputClassName}
                  />
                ) : (
                  <div>
                    <input
                      id="property-image-file"
                      type="file"
                      accept={acceptedImageTypes.join(",")}
                      className="peer sr-only"
                      onChange={(event) => {
                        selectImage(event.currentTarget.files?.[0])
                        event.currentTarget.value = ""
                      }}
                    />
                    <label
                      htmlFor="property-image-file"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault()
                        if (!isSubmitting) selectImage(event.dataTransfer.files?.[0])
                      }}
                      className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-[#FAFBF8] px-4 py-5 text-center text-sm text-muted-foreground transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary hover:border-primary"
                    >
                      <ImageIcon className="size-6 text-primary" aria-hidden="true" />
                      <span className="max-w-full truncate">{imageFile?.name || t("dropImage")}</span>
                      <span className="text-xs">{t("imageHint")}</span>
                    </label>
                  </div>
                )}
                {preview && (
                  <div className="rounded-lg border border-border bg-[#FAFBF8] p-3">
                    <p className="mb-2 text-xs font-medium text-primary">{t("preview")}</p>
                    <Image src={preview} alt={t("preview")} width={800} height={450} unoptimized className="aspect-video w-full rounded-md object-cover" onError={() => { setPreview(""); setImageFile(null); toast.error(t("previewError")) }} />
                  </div>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-5 flex w-full items-center gap-3">
              <span className="rounded-md bg-accent/50 px-3 py-1 text-sm font-semibold text-primary">03</span>
              <span className="font-heading text-xl text-primary sm:text-2xl">{t("contactDetails")}</span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </legend>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="owner-name">{t("ownerName")} <span className="text-destructive">*</span></Label>
                <Input id="owner-name" name="ownerName" autoComplete="name" defaultValue={user.name} maxLength={150} required className={inputClassName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner-email">{t("email")} <span className="text-destructive">*</span></Label>
                <Input id="owner-email" name="ownerEmail" type="email" autoComplete="email" defaultValue={user.email} maxLength={254} required className={inputClassName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner-phone">{t("phone")}</Label>
                <Input id="owner-phone" name="ownerPhone" type="tel" autoComplete="tel" placeholder="+49 30 1234567" maxLength={40} className={inputClassName} />
              </div>
            </div>
          </fieldset>

          <div className="flex items-start gap-3">
            <input id="property-privacy" name="privacy" type="checkbox" required className="mt-1 size-4 shrink-0 accent-primary" />
            <label htmlFor="property-privacy" className="text-sm leading-6 text-muted-foreground">
              {t.rich("privacy", {
                privacy: (chunks) => <DemoNotice type="privacy" className="text-primary underline underline-offset-4">{chunks}</DemoNotice>,
              })}
            </label>
          </div>
          <Button type="submit" disabled={isSubmitting} className="h-12 w-full gap-3 rounded-lg bg-primary text-sm font-semibold text-white hover:bg-[#172E2B]">
            {t(isSubmitting ? "submitting" : "submit")}
            {isSubmitting ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
          </Button>
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" aria-hidden="true" />{t("noObligation")}
          </p>
        </fieldset>
      </form>
    </div>
  )
}
