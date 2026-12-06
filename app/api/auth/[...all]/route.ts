import { getAuth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

export const runtime = "nodejs"

export const { POST, GET } = toNextJsHandler(async (request: Request) => {
  const auth = await getAuth()
  return auth.handler(request)
})
