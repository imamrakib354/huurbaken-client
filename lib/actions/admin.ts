"use server"

import { authFetch } from "@/lib/core/server"
import { fromPropertyApi, type ApiProperty } from "@/lib/core/property"
import { requireRole } from "@/lib/current-user"
import type { IAdminUser } from "@/lib/types/user"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:5000"

async function getAdminData<T>(resource: "properties" | "users"): Promise<T[]> {
  await requireRole("admin")
  const response = await authFetch(`${API_BASE_URL}/api/v1/${resource}`)
  if (!response.ok) throw new Error(`Could not load ${resource}.`)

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
