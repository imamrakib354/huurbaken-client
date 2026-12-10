import "server-only"

import { betterAuth } from "better-auth"
import type { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { jwt } from "better-auth/plugins"
import { getMongoClient } from "@/lib/mongodb"

function parseOrigin(value: string, name: string) {
  const url = URL.canParse(value) ? new URL(value) : undefined
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(
    url?.hostname ?? ""
  )

  if (
    !url ||
    !(url.protocol === "https:" || (url.protocol === "http:" && isLocal)) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    value.includes("*")
  ) {
    throw new Error(
      `${name} must contain only HTTPS origins (HTTP is allowed for localhost), without paths or wildcards.`
    )
  }

  return url
}

function createAuth(client: MongoClient) {
  const primary = parseOrigin(
    process.env.BETTER_AUTH_URL?.trim() ?? "",
    "BETTER_AUTH_URL"
  )
  const authOrigin = primary.origin
  const trustedHosts = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .map(value => parseOrigin(value, "BETTER_AUTH_TRUSTED_ORIGINS").host)

  return betterAuth({
    // Auth URLs follow the request's domain; other hosts get the primary URL.
    baseURL: {
      allowedHosts: [...new Set([primary.host, ...trustedHosts])],
      fallback: authOrigin,
    },

    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    user: {
      additionalFields: {
        role: {
          type: ["seller", "admin"],
          required: true,
          defaultValue: "seller",
          input: false,
        },
      },
    },

    socialProviders:
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {},

    database: mongodbAdapter(client.db("HuurbakenDB"), {
      client,
    }),

    plugins: [
      jwt({
        jwt: {
          // Fixed for every domain: the backend verifies against one origin.
          issuer: authOrigin,
          audience: authOrigin,
          definePayload: ({ user }) => ({
            id: user.id,
            email: user.email,
            role: user.role,
          }),
        },
      }),
    ],

    session: {
      cookieCache: {
        enabled: false,
      },
    },
  })
}

export type Auth = ReturnType<typeof createAuth>

let cachedAuth: { client: MongoClient; promise: Promise<Auth> } | undefined

export async function getAuth(): Promise<Auth> {
  const client = await getMongoClient()
  if (cachedAuth?.client === client) return cachedAuth.promise

  const entry = {
    client,
    promise: Promise.resolve().then(async () => {
      const auth = createAuth(client)
      await auth.$context
      return auth
    }),
  }
  cachedAuth = entry
  entry.promise = entry.promise.catch(error => {
    if (cachedAuth === entry) cachedAuth = undefined
    throw error
  })

  // A recovered MongoDB client gets a fresh adapter, never the old client's Db.
  return entry.promise
}
