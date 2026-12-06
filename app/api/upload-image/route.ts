import { getAuth } from "@/lib/auth"

export const runtime = "nodejs"

const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"]
const maximumFileSize = 4 * 1024 * 1024

export async function POST(request: Request) {
  const auth = await getAuth()
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  })

  if (!session?.user) {
    return Response.json({ message: "Please sign in." }, { status: 401 })
  }
  if (session.user.role !== "seller" && session.user.role !== "admin") {
    return Response.json({ message: "Not authorized." }, { status: 403 })
  }

  try {
    const formData = await request.formData()
    const image = formData.get("image")
    const imageData = new FormData()

    if (image instanceof File) {
      if (!acceptedImageTypes.includes(image.type) || image.size === 0) {
        return Response.json(
          { message: "Choose a JPG, PNG or WebP image." },
          { status: 400 }
        )
      }
      if (image.size > maximumFileSize) {
        return Response.json(
          { message: "Image size must be 4 MB or less." },
          { status: 400 }
        )
      }
      imageData.append(
        "image",
        Buffer.from(await image.arrayBuffer()).toString("base64")
      )
    } else if (typeof image === "string") {
      try {
        const url = new URL(image)
        if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error()
      } catch {
        return Response.json(
          { message: "Enter a valid image URL." },
          { status: 400 }
        )
      }
      imageData.append("image", image)
    } else {
      return Response.json({ message: "Choose an image." }, { status: 400 })
    }

    const apiKey = process.env.IMGBB_API_KEY
    if (!apiKey) {
      return Response.json(
        { message: "Image upload is not configured." },
        { status: 500 }
      )
    }

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: imageData,
    })
    const result = (await response.json()) as {
      success?: boolean
      data?: { display_url?: string; url?: string }
    }
    const imageUrl = result.data?.display_url || result.data?.url

    if (!response.ok || !result.success || !imageUrl) {
      return Response.json({ message: "Image upload failed." }, { status: 502 })
    }

    return Response.json({ imageUrl })
  } catch {
    return Response.json({ message: "Image upload failed." }, { status: 500 })
  }
}
