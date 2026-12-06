"use server"

import { authFetch } from "@/lib/core/server"
import { revalidatePath } from "next/cache"
import { fromPropertyApi, type ApiProperty } from "@/lib/core/property"
import { requireRole } from "@/lib/current-user"
import type { PropertyStatusUpdate } from "@/lib/types/property"
import type { IAdminUser } from "@/lib/types/user"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:5000"

async function getAdminData<T>(resource: "properties" | "users"): Promise<T[]> {
  await requireRole("admin")
  let response: Response
  try {
    response = await authFetch(`${API_BASE_URL}/api/v1/${resource}`)
  } catch (error) {
    console.error(`[Admin API] ${resource} request failed:`, error instanceof Error ? error.message : "Unknown error")
    throw new Error(`Could not load ${resource}.`)
  }
  if (!response.ok) {
    console.error(`[Admin API] GET /api/v1/${resource} returned HTTP ${response.status}`)
    throw new Error(`Could not load ${resource}.`)
  }

  const result = (await response.json()) as { data: T[] }
  if (!Array.isArray(result.data)) throw new Error(`Invalid ${resource} response.`)
  return result.data
}

export async function getAdminProperties() {
  const properties = await getAdminData<ApiProperty>("properties")
  return properties.map(fromPropertyApi)
}

export async function getAdminUsers() {
  return getAdminData<IAdminUser>("users")
}

export async function updatePropertyStatus(id: string, update: PropertyStatusUpdate) {
  await requireRole("admin")
  if (!/^[a-f0-9]{24}$/i.test(id)) return { success: false, error: "notFound" } as const

  const response = await authFetch(`${API_BASE_URL}/api/v1/properties/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      status: update.status,
      offerPrice: update.offerPrice,
      purchasePrice: update.purchasePrice,
      publishOnHomepage: update.publishOnHomepage,
    }),
  })
  if (!response.ok) {
    console.error(`[Admin API] Property status update returned HTTP ${response.status}`)
    if (response.status === 400) return { success: false, error: "invalidDetails" } as const
    if (response.status === 401 || response.status === 403) return { success: false, error: "notAllowed" } as const
    if (response.status === 404) return { success: false, error: "notFound" } as const
    if (response.status === 409) return { success: false, error: "conflict" } as const
    return { success: false, error: "saveError" } as const
  }

  revalidatePath("/Dashboard/admin")
  revalidatePath("/Dashboard/admin/properties")
  revalidatePath("/Dashboard/seller", "layout")
  revalidatePath("/Dashboard/profile")
  revalidatePath("/")
  return { success: true } as const
}
