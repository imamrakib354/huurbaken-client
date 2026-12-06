"use client"

import { useEffect, useId, useState, type FormEvent } from "react"
import { Camera, LoaderCircle, LockKeyhole, Pencil, UploadCloud, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "@/i18n/navigation"
import { updateMyProfile } from "@/lib/actions/profile"
import { uploadImage } from "@/lib/actions/uploadImage"
import { useSession } from "@/lib/auth-client"
import type { IUserProfile } from "@/lib/types/user"

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"]
const maximumSize = 4 * 1024 * 1024

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

export default function EditProfileDialog({ profile }: { profile: IUserProfile }) {
  const t = useTranslations("Profile")
  const id = useId()
  const router = useRouter()
  const { refetch } = useSession()
  const [open, setOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState(profile.image ?? "")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const preview = filePreview || (isHttpsUrl(imageUrl) ? imageUrl : "")

  useEffect(() => {
    return () => { if (filePreview) URL.revokeObjectURL(filePreview) }
  }, [filePreview])

  function selectFile(file?: File) {
    if (!file) return
    if (!acceptedTypes.includes(file.type) || file.size === 0) {
      setError(t("imageTypeError"))
      return
    }
    if (file.size > maximumSize) {
      setError(t("imageSizeError"))
      return
    }
    setError("")
    setImageFile(file)
    setFilePreview(URL.createObjectURL(file))
    setImageUrl("")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const data = new FormData(event.currentTarget)
    const name = String(data.get("name") ?? "").trim()
    const url = imageUrl.trim()
    if (!name) { setError(t("nameRequired")); return }
    if (!imageFile && url && !isHttpsUrl(url)) { setError(t("imageUrlError")); return }

    setError("")
    setIsSaving(true)
    try {
      const image = imageFile ? await uploadImage(imageFile) : url || null
      const result = await updateMyProfile({ name, image })
      if (!result.success) { setError(t(result.error)); return }
      setOpen(false)
      toast.success(t("saveSuccess"))
      router.refresh()
      await refetch({ query: { disableCookieCache: true } })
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
      setError("")
      setImageFile(null)
      setFilePreview("")
      setImageUrl(profile.image ?? "")
    }}>
      <DialogTrigger render={<Button type="button" variant="outline" className="h-10 w-fit gap-2 border-primary/30 bg-white px-4 text-primary hover:bg-accent/20" />}><Pencil aria-hidden="true" />{t("edit")}</DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-5 sm:max-w-lg sm:p-6">
        <DialogClose render={<Button type="button" variant="ghost" size="icon-sm" disabled={isSaving} aria-label={t("close")} className="absolute top-3 right-3" />}><X aria-hidden="true" /></DialogClose>
        <DialogHeader className="border-b border-border pr-6 pb-4">
          <DialogTitle className="flex items-center gap-3 text-lg font-semibold text-primary"><span className="rounded-lg bg-accent/30 p-2"><Pencil className="size-5" aria-hidden="true" /></span>{t("edit")}</DialogTitle>
          <DialogDescription className="text-xs">{t("editDescription")}</DialogDescription>
        </DialogHeader>
        <form method="post" onSubmit={handleSubmit} aria-busy={isSaving}>
          <fieldset disabled={isSaving} className="space-y-5">
            <div>
              <p className="mb-3 text-sm font-medium">{t("picture")}</p>
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="relative shrink-0">
                  <Avatar className="size-24">
                    {preview && <AvatarImage src={preview} alt={t("preview")} />}
                    <AvatarFallback className="bg-accent/40 text-3xl font-semibold text-primary">{profile.name.trim().charAt(0).toUpperCase() || "U"}</AvatarFallback>
                  </Avatar>
                  <span className="pointer-events-none absolute right-0 bottom-0 rounded-full border-2 border-white bg-primary p-1.5 text-white"><Camera className="size-3.5" aria-hidden="true" /></span>
                </div>
                <div className="w-full flex-1">
                  <input id={`${id}-file`} type="file" accept={acceptedTypes.join(",")} className="peer sr-only" onChange={event => {
                    selectFile(event.currentTarget.files?.[0])
                    event.currentTarget.value = ""
                  }} />
                  <label htmlFor={`${id}-file`} onDragOver={event => event.preventDefault()} onDrop={event => {
                    event.preventDefault()
                    if (!isSaving) selectFile(event.dataTransfer.files?.[0])
                  }} className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-primary/30 bg-background/40 p-4 text-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary hover:border-primary">
                    <UploadCloud className="size-6 text-primary" aria-hidden="true" />
                    <span className="max-w-full truncate text-xs font-semibold">{imageFile?.name || t("upload")}</span>
                    <span className="text-xs text-muted-foreground">{t("dropHint")}</span>
                    <span className="text-[11px] text-muted-foreground">{t("imageHint")}</span>
                  </label>
                </div>
              </div>
              <Label htmlFor={`${id}-url`} className="mt-4 mb-2">{t("imageUrl")}</Label>
              <Input id={`${id}-url`} name="imageUrl" type="url" pattern="https://.*" placeholder="https://example.com/photo.jpg" value={imageUrl} onChange={event => {
                setImageUrl(event.target.value)
                setImageFile(null)
                setFilePreview("")
                setError("")
              }} className="h-10 bg-white" />
              {(preview || imageFile || imageUrl) && <Button type="button" variant="link" className="mt-1 h-7 px-0 text-xs" onClick={() => { setImageUrl(""); setImageFile(null); setFilePreview(""); setError("") }}>{t("removePicture")}</Button>}
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${id}-name`}>{t("name")} *</Label>
              <Input id={`${id}-name`} name="name" defaultValue={profile.name} maxLength={100} required autoComplete="name" className="h-10 bg-white" />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${id}-email`}>{t("email")}</Label>
              <div className="relative"><Input id={`${id}-email`} value={profile.email} readOnly aria-describedby={`${id}-email-hint`} className="h-10 bg-muted/40 pr-10 text-muted-foreground" /><LockKeyhole className="absolute top-3 right-3 size-4 text-muted-foreground" aria-hidden="true" /></div>
              <p id={`${id}-email-hint`} className="text-xs text-muted-foreground">{t("emailHint")}</p>
            </div>
          </fieldset>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          <DialogFooter className="mx-0 mt-6 mb-0 border-0 bg-transparent p-0">
            <DialogClose render={<Button type="button" variant="outline" disabled={isSaving} className="h-10 bg-white px-5" />}>{t("cancel")}</DialogClose>
            <Button type="submit" disabled={isSaving} className="h-10 px-5">{isSaving && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{t(isSaving ? "saving" : "saveChanges")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
