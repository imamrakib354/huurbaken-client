"use server"

import { authFetch } from "@/lib/core/server"
import { requireRole } from "@/lib/current-user"
import type { IProperty, PropertyFormData } from "@/lib/types/property"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:5000"
const PROPERTIES_API = `${API_BASE_URL}/api/v1/properties`

export async function createProperty(property: PropertyFormData) {
  await requireRole("seller")

  const response = await authFetch(PROPERTIES_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(property),
  })

  if (!response.ok) throw new Error("Could not submit the property inquiry.")
  return response.json()
}

export async function getMyProperties(): Promise<IProperty[]> {
  await requireRole("seller")

  const response = await authFetch(`${PROPERTIES_API}/me`)
  if (!response.ok) throw new Error("Could not load your properties.")

  const result = (await response.json()) as { data: IProperty[] }
  if (!Array.isArray(result.data)) {
    throw new Error("Invalid properties response.")
  }

  return result.data
}
