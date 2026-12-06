export async function uploadImage(image: File | string): Promise<string> {
  const formData = new FormData()
  formData.append("image", image)

  const response = await fetch("/api/upload-image", {
    method: "POST",
    body: formData,
  })
  const result = (await response.json()) as { imageUrl?: string }

  if (!response.ok || !result.imageUrl) {
    throw new Error("Could not upload the image.")
  }

  return result.imageUrl
}
