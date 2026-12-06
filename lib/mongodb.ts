import "server-only"

import { MongoClient } from "mongodb"

type MongoConnection = {
  client: MongoClient
  promise: Promise<MongoClient>
}

// Share the pool across module reloads and requests in each warm Vercel instance.
const mongoGlobal = globalThis as typeof globalThis & {
  huurbakenMongo?: MongoConnection
}

export async function getMongoClient(): Promise<MongoClient> {
  if (mongoGlobal.huurbakenMongo) return mongoGlobal.huurbakenMongo.promise

  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error("MONGODB_URI is required for authentication.")

  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 60_000,
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
  })
  // Defer connection until the entry and its close listener are registered.
  const connection: MongoConnection = {
    client,
    promise: Promise.resolve().then(() => client.connect()),
  }
  mongoGlobal.huurbakenMongo = connection

  client.on("topologyClosed", () => {
    if (mongoGlobal.huurbakenMongo === connection) {
      mongoGlobal.huurbakenMongo = undefined
      console.warn("[MongoDB] Topology closed. The next auth request will reconnect.")
    }
  })

  connection.promise = connection.promise.catch(async error => {
    // An older failed attempt must not invalidate a newer connection.
    if (mongoGlobal.huurbakenMongo === connection) {
      mongoGlobal.huurbakenMongo = undefined
    }
    console.error("[MongoDB] Connection initialization failed:", error)
    await client.close().catch(() => {})
    throw error
  })

  // Do not close a healthy shared client at the end of a request.
  return connection.promise
}
