"use server"

import { revalidatePath } from "next/cache"
import { authFetch } from "@/lib/core/server"
import { fromPropertyApi, toPropertyApi, type ApiProperty } from "@/lib/core/property"
import { requireRole } from "@/lib/current-user"
import type { IProperty, IRecentProperty, PropertyFormData } from "@/lib/types/property"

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
