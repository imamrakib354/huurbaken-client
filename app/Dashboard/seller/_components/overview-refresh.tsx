"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function OverviewRefresh() {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => router.refresh()
    const interval = window.setInterval(refresh, 30000)
    window.addEventListener("focus", refresh)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener("focus", refresh)
    }
  }, [router])

  return null
}
