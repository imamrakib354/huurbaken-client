import { createAuthClient } from "better-auth/react"
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins"

import type { Auth } from "@/lib/auth"

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<Auth>(),
    jwtClient(),
  ],
})

export const { signIn, signUp, signOut, useSession } = authClient
