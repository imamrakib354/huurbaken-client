import "server-only"

import { betterAuth } from "better-auth"
import type { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { jwt } from "better-auth/plugins"
import { getMongoClient } from "@/lib/mongodb"

function createAuth(client: MongoClient) {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,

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
