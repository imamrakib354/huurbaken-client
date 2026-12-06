"use server"

import { revalidatePath } from "next/cache"
import { authFetch } from "@/lib/core/server"
import { requireUser } from "@/lib/current-user"
import type { IUserProfile } from "@/lib/types/user"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:5000"

export async function getMyProfile(): Promise<IUserProfile> {
  await requireUser()
  const response = await authFetch(`${API_BASE_URL}/api/v1/users/me`)
  if (!response.ok) throw new Error("Could not load your profile.")
  const result = (await response.json()) as { data: IUserProfile }
  return result.data
}

export async function updateMyProfile(profile: { name: string; image: string | null }) {
  await requireUser()
  const response = await authFetch(`${API_BASE_URL}/api/v1/users/me`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: profile.name, image: profile.image }),
  })
  if (!response.ok) {
    return { success: false, error: response.status === 400 ? "invalidDetails" : "saveError" } as const
  }
  revalidatePath("/Dashboard", "layout")
  return { success: true } as const
}
