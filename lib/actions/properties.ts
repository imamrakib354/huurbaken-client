"use server"

import { revalidatePath } from "next/cache"
import { authFetch } from "@/lib/core/server"
import { fromPropertyApi, toPropertyApi, type ApiProperty } from "@/lib/core/property"
import { requireRole } from "@/lib/current-user"
import type { IProperty, IRecentProperty, OfferResponseRequest, PropertyFormData } from "@/lib/types/property"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:5000"
const PROPERTIES_API = `${API_BASE_URL}/api/v1/properties`

export async function getRecentProperties(): Promise<IRecentProperty[]> {
  const response = await fetch(`${PROPERTIES_API}/recent`, { cache: "no-store" })
  if (!response.ok) throw new Error("Could not load public properties.")
  const result = (await response.json()) as {
    data: Pick<ApiProperty, "_id" | "title" | "propertyType" | "city" | "size" | "units" | "rentalStatus" | "imageUrl" | "purchasePrice" | "purchasedAt">[]
  }
  if (!Array.isArray(result.data)) throw new Error("Invalid properties response.")
  return result.data.map(({ size, units, imageUrl, ...property }) => ({
    ...property,
    propertySize: size,
    numberOfUnits: units,
    image: imageUrl,
  }))
}

export async function createProperty(property: PropertyFormData) {
  await requireRole("seller")

  const response = await authFetch(PROPERTIES_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toPropertyApi(property)),
  })

  if (!response.ok) throw new Error("Could not submit the property inquiry.")
  return response.json()
}

export async function getMyProperties(): Promise<IProperty[]> {
  await requireRole("seller")

  const response = await authFetch(`${PROPERTIES_API}/me`)
  if (!response.ok) throw new Error("Could not load your properties.")

  const result = (await response.json()) as { data: ApiProperty[] }
  if (!Array.isArray(result.data)) {
    throw new Error("Invalid properties response.")
  }

  return result.data.map(fromPropertyApi)
}

export async function getProperty(id: string): Promise<IProperty | null> {
  await requireRole("seller")
  if (!/^[a-f0-9]{24}$/i.test(id)) return null

  const response = await authFetch(`${PROPERTIES_API}/${id}`)
  if ([400, 403, 404].includes(response.status)) return null
  if (!response.ok) throw new Error("Could not load the property.")

  const result = (await response.json()) as { data: ApiProperty }
  return fromPropertyApi(result.data)
}

function mutationError(status: number, fallback: "updateError" | "deleteError") {
  if (status === 409) return "notPending"
  if (status === 403) return "notAllowed"
  if (status === 404) return "notFound"
  if (status === 400) return "invalidData"
  return fallback
}

export async function updateProperty(id: string, property: Partial<PropertyFormData>) {
  await requireRole("seller")
  if (!/^[a-f0-9]{24}$/i.test(id)) return { success: false, error: "notFound" } as const

  const response = await authFetch(`${PROPERTIES_API}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toPropertyApi(property)),
  })
  if (!response.ok) {
    return { success: false, error: mutationError(response.status, "updateError") } as const
  }

  revalidatePath("/Dashboard/seller")
  revalidatePath(`/Dashboard/seller/properties/${id}`)
  revalidatePath("/Dashboard/admin")
  revalidatePath("/Dashboard/admin/properties")
  return { success: true } as const
}

export async function deleteProperty(id: string) {
  await requireRole("seller")
  if (!/^[a-f0-9]{24}$/i.test(id)) return { success: false, error: "notFound" } as const

  const response = await authFetch(`${PROPERTIES_API}/${id}`, { method: "DELETE" })
  if (!response.ok) {
    return { success: false, error: mutationError(response.status, "deleteError") } as const
  }

  revalidatePath("/Dashboard/seller")
  revalidatePath("/Dashboard/admin")
  revalidatePath("/Dashboard/admin/properties")
  return { success: true } as const
}

export async function respondToOffer(id: string, reply: OfferResponseRequest) {
  await requireRole("seller")
  if (
    !/^[a-f0-9]{24}$/i.test(id) || !reply ||
    !["accept", "reject", "counter"].includes(reply.action) ||
    !Number.isInteger(reply.offerVersion) || reply.offerVersion < 1
  ) {
    return { success: false, error: "invalidResponse" } as const
  }
  if (
    reply.action === "counter" &&
    (!Number.isFinite(reply.counterOfferPrice) || reply.counterOfferPrice <= 0)
  ) {
    return { success: false, error: "invalidCounteroffer" } as const
  }

  const response = await authFetch(`${PROPERTIES_API}/${id}/offer-response`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: reply.action,
      offerVersion: reply.offerVersion,
      ...(reply.action === "counter" ? { counterOfferPrice: reply.counterOfferPrice } : {}),
    }),
  })
  if (!response.ok) {
    if (response.status === 400) return { success: false, error: "invalidResponse" } as const
    if (response.status === 401 || response.status === 403) return { success: false, error: "notAllowed" } as const
    if (response.status === 404 || response.status === 501) return { success: false, error: "unavailable" } as const
    if (response.status === 409) return { success: false, error: "conflict" } as const
    return { success: false, error: "saveError" } as const
  }

  const result = (await response.json()) as { data?: ApiProperty }
  const expectedResponse = { accept: "accepted", reject: "rejected", counter: "countered" } as const
  if (
    !result.data || result.data._id !== id ||
    result.data.offerResponse !== expectedResponse[reply.action] ||
    result.data.offerVersion !== reply.offerVersion ||
    (reply.action === "counter" && result.data.counterOfferPrice !== reply.counterOfferPrice)
  ) {
    return { success: false, error: "saveError" } as const
  }

  revalidatePath("/Dashboard/seller")
  revalidatePath(`/Dashboard/seller/properties/${id}`)
  revalidatePath("/Dashboard/admin")
  revalidatePath("/Dashboard/admin/properties")
  return { success: true, property: fromPropertyApi(result.data) } as const
}
