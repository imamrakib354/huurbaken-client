import assert from "node:assert/strict"
import { EventEmitter } from "node:events"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import vm from "node:vm"
import { betterAuth } from "better-auth"
import { memoryAdapter } from "better-auth/adapters/memory"
import { jwt } from "better-auth/plugins"
import { createLocalJWKSet, jwtVerify } from "jose"
import ts from "typescript"

// Exercise the real connection/auth modules with simulated driver failures.
// No MongoDB server, production credentials, or database writes are involved.
function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

function harness({ connections = [], contexts = [] } = {}) {
  const clients = []
  const authInstances = []
  const logs = []
  const env = {
    MONGODB_URI: "mongodb://fictional.invalid/test",
    BETTER_AUTH_URL: "http://localhost:3000",
  }
  const context = vm.createContext({
    URL,
    process: { env },
    console: {
      warn: (...args) => logs.push(args),
      error: (...args) => logs.push(args),
    },
  })

  class FakeMongoClient extends EventEmitter {
    constructor(uri, options) {
      super()
      this.uri = uri
      this.options = options
      this.connectPlan = connections.shift()
      this.connectCalls = 0
      this.closeCalls = 0
      clients.push(this)
    }
    async connect() {
      this.connectCalls++
      if (this.connectPlan) await this.connectPlan(this)
      return this
    }
    async close() {
      this.closeCalls++
      this.emit("topologyClosed")
    }
    db(name) { return { client: this, name } }
  }

  const dependencies = {
    "server-only": {},
    mongodb: { MongoClient: FakeMongoClient },
    "@better-auth/mongo-adapter": {
      mongodbAdapter: (db, options) => ({ db, ...options }),
    },
    "better-auth/plugins": { jwt: options => options },
    "better-auth": {
      betterAuth(options) {
        const initialize = contexts.shift()
        const auth = {
          options,
          $context: initialize ? initialize() : Promise.resolve({}),
        }
        authInstances.push(auth)
        return auth
      },
    },
  }

  function load(path, overrides = {}) {
    const source = readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    })
    const exports = {}
    const imports = { ...dependencies, ...overrides }
    const run = vm.runInContext(`(function(exports, require) {\n${outputText}\n})`, context, { filename: path })
    run(exports, name => {
      assert.ok(name in imports, `Unexpected import: ${name}`)
      return imports[name]
    })
    return exports
  }

  const mongo = load("lib/mongodb.ts")
  dependencies["@/lib/mongodb"] = mongo
  return { mongo, clients, authInstances, logs, env, load }
}

test("missing URI fails before creating a client and can be corrected", async () => {
  const h = harness()
  delete h.env.MONGODB_URI
  await assert.rejects(h.mongo.getMongoClient(), /MONGODB_URI is required/)
  assert.equal(h.clients.length, 0)
  h.env.MONGODB_URI = "mongodb://fictional.invalid/test"
  assert.equal(await h.mongo.getMongoClient(), h.clients[0])
})

test("concurrent requests and module reloads share one connected pool in production", async () => {
  const ready = deferred()
  const h = harness({ connections: [() => ready.promise] })
  h.env.NODE_ENV = "production"
  const pending = Array.from({ length: 20 }, () => h.mongo.getMongoClient())
  assert.equal(h.clients.length, 1)
  ready.resolve()
  const results = await Promise.all(pending)
  assert.ok(results.every(client => client === h.clients[0]))
  assert.equal(h.clients[0].connectCalls, 1)
  assert.equal(h.clients[0].closeCalls, 0)
  const reloaded = h.load("lib/mongodb.ts")
  assert.equal(await reloaded.getMongoClient(), h.clients[0])
  assert.equal(h.clients.length, 1)
  assert.equal(h.clients[0].options.maxPoolSize, 10)
  assert.equal(h.clients[0].options.minPoolSize, 0)
  assert.equal(h.clients[0].options.maxIdleTimeMS, 60_000)
})

test("failed initialization is not cached; only the failed client is closed", async () => {
  const failure = new Error("Simulated server-selection timeout")
  const h = harness({ connections: [() => Promise.reject(failure)] })
  const requests = [h.mongo.getMongoClient(), h.mongo.getMongoClient()]
  const results = await Promise.allSettled(requests)
  assert.ok(results.every(result => result.status === "rejected" && result.reason === failure))
  assert.equal(h.clients[0].closeCalls, 1)
  const recovered = await h.mongo.getMongoClient()
  assert.equal(recovered, h.clients[1])
  assert.equal(recovered.closeCalls, 0)
  assert.equal(await h.mongo.getMongoClient(), recovered)
})

test("a closed topology invalidates the previously successful connection", async () => {
  const h = harness()
  const previous = await h.mongo.getMongoClient()
  previous.emit("topologyClosed")
  const recovered = await h.mongo.getMongoClient()
  assert.notEqual(recovered, previous)
  assert.equal(recovered.connectCalls, 1)
  assert.equal(recovered.closeCalls, 0)
  assert.equal(h.logs.length, 1)
})

test("late failure and close events from an older client cannot evict its replacement", async () => {
  const first = deferred()
  const h = harness({ connections: [() => first.promise] })
  const pending = h.mongo.getMongoClient()
  const rejected = assert.rejects(pending, /Simulated old connection failure/)
  h.clients[0].emit("topologyClosed")
  const replacement = await h.mongo.getMongoClient()
  first.reject(new Error("Simulated old connection failure"))
  await rejected
  h.clients[0].emit("topologyClosed")
  assert.equal(await h.mongo.getMongoClient(), replacement)
  assert.equal(h.clients.length, 2)
  assert.equal(replacement.closeCalls, 0)
})

test("Better Auth waits for connection and context readiness; concurrent callers share initialization", async () => {
  const connected = deferred()
  const initialized = deferred()
  const started = deferred()
  const h = harness({
    connections: [() => connected.promise],
    contexts: [() => { started.resolve(); return initialized.promise }],
  })
  const { getAuth } = h.load("lib/auth.ts")
  let settled = false
  const pending = Promise.all(Array.from({ length: 10 }, () => getAuth()))
    .then(result => { settled = true; return result })
  assert.equal(h.authInstances.length, 0)
  connected.resolve()
  await started.promise
  assert.equal(h.authInstances.length, 1)
  assert.equal(settled, false)
  initialized.resolve({})
  const results = await pending
  const auth = results[0]
  assert.ok(results.every(value => value === auth))
  assert.equal(auth.options.database.client, h.clients[0])
  assert.equal(auth.options.database.db.client, h.clients[0])
  assert.equal(auth.options.database.db.name, "HuurbakenDB")
  assert.equal(auth.options.user.additionalFields.role.input, false)
  assert.equal(auth.options.session.cookieCache.enabled, false)
  const user = { id: "fictional", email: "seller@example.invalid", role: "seller" }
  const payload = auth.options.plugins[0].jwt.definePayload({ user })
  assert.deepEqual({ ...payload }, user)
})

test("auth and its database adapter are rebuilt together after topology closure", async () => {
  const h = harness()
  const { getAuth } = h.load("lib/auth.ts")
  const previous = await getAuth()
  h.clients[0].emit("topologyClosed")
  const recovered = await getAuth()
  assert.notEqual(recovered, previous)
  assert.equal(recovered.options.database.client, h.clients[1])
  assert.equal(recovered.options.database.db.client, h.clients[1])
  assert.equal(await getAuth(), recovered)
  assert.equal(h.authInstances.length, 2)
})

test("a failed auth context is not permanently cached or mistaken for a missing session", async () => {
  const failure = new Error("Simulated auth initialization failure")
  const h = harness({ contexts: [() => Promise.reject(failure)] })
  const { getAuth } = h.load("lib/auth.ts")
  await assert.rejects(getAuth(), error => error === failure)
  const recovered = await getAuth()
  assert.equal(recovered, h.authInstances[1])
  assert.equal(h.clients.length, 1)
  assert.equal(h.clients[0].closeCalls, 0)
})

test("auth GET/POST handlers await readiness and do not replay failed mutations", async () => {
  const h = harness()
  const ready = deferred()
  const calls = []
  const { GET, POST, runtime } = h.load("app/api/auth/[...all]/route.ts", {
    "@/lib/auth": { getAuth: () => ready.promise },
    "better-auth/next-js": { toNextJsHandler: handler => ({ GET: handler, POST: handler }) },
  })
  const getRequest = { method: "GET" }
  const postRequest = { method: "POST" }
  const pending = [GET(getRequest), POST(postRequest)]
  assert.equal(calls.length, 0)
  ready.resolve({ handler: request => { calls.push(request); return request.method } })
  assert.deepEqual(await Promise.all(pending), ["GET", "POST"])
  assert.equal(runtime, "nodejs")
  const failure = new Error("Simulated failed mutation")
  let attempts = 0
  const broken = h.load("app/api/auth/[...all]/route.ts", {
    "@/lib/auth": { getAuth: async () => ({ handler: () => { attempts++; throw failure } }) },
    "better-auth/next-js": { toNextJsHandler: handler => ({ GET: handler, POST: handler }) },
  })
  await assert.rejects(broken.POST(postRequest), error => error === failure)
  assert.equal(attempts, 1)
})

const primary = "https://huurbakenimam.vercel.app"
const origins = [
  "http://localhost:3000",
  "https://huurbaken-client.vercel.app",
  primary,
]

test("auth URLs are allowlisted and JWT issuer/audience stay on the primary origin", async () => {
  const h = harness()
  h.env.BETTER_AUTH_URL = `${primary}/`
  h.env.BETTER_AUTH_TRUSTED_ORIGINS = ` ${origins.join(" , ")}, `
  const { options } = await h.load("lib/auth.ts").getAuth()
  assert.equal(options.baseURL.fallback, primary)
  assert.deepEqual(
    [...options.baseURL.allowedHosts].sort(),
    origins.map(origin => new URL(origin).host).sort()
  )
  assert.equal(options.plugins[0].jwt.issuer, primary)
  assert.equal(options.plugins[0].jwt.audience, primary)
})

test("missing or unsafe auth origins are rejected", async () => {
  const invalid = [
    "not-a-url",
    "ftp://example.invalid",
    "http://example.invalid",
    "https://*.vercel.app",
    "https://example.invalid/path",
    "https://user:pass@example.invalid",
    "https://example.invalid?x=1",
  ]
  const cases = [
    ["BETTER_AUTH_URL", undefined],
    ...invalid.flatMap(value => [
      ["BETTER_AUTH_URL", value],
      ["BETTER_AUTH_TRUSTED_ORIGINS", value],
    ]),
  ]
  for (const [name, value] of cases) {
    const h = harness()
    h.env[name] = value
    await assert.rejects(h.load("lib/auth.ts").getAuth(), new RegExp(name), `${name}=${value}`)
    assert.equal(h.authInstances.length, 0)
  }
})

// Real Better Auth with an in-memory database; no network or MongoDB access.
test("sessions and OAuth follow each domain while JWTs verify against the primary", async t => {
  const trusted = origins.join(",")
  const previous = process.env.BETTER_AUTH_TRUSTED_ORIGINS
  process.env.BETTER_AUTH_TRUSTED_ORIGINS = trusted
  t.after(() => {
    if (previous === undefined) delete process.env.BETTER_AUTH_TRUSTED_ORIGINS
    else process.env.BETTER_AUTH_TRUSTED_ORIGINS = previous
  })

  const h = harness()
  Object.assign(h.env, {
    BETTER_AUTH_URL: primary,
    BETTER_AUTH_TRUSTED_ORIGINS: trusted,
    GOOGLE_CLIENT_ID: "fictional-id",
    GOOGLE_CLIENT_SECRET: "fictional-secret",
  })
  const database = { user: [], session: [], account: [], verification: [], jwks: [] }
  const { getAuth } = h.load("lib/auth.ts", {
    "better-auth": {
      betterAuth: options => betterAuth({ ...options, secret: "fictional-test-secret-0123456789abcdef" }),
    },
    "better-auth/plugins": { jwt },
    "@better-auth/mongo-adapter": { mongodbAdapter: () => memoryAdapter(database) },
  })
  const auth = await getAuth()
  const call = (origin, path, { body, headers } = {}) =>
    auth.handler(new Request(`${origin}/api/auth${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        host: new URL(origin).host,
        origin,
        ...(body && { "content-type": "application/json" }),
        ...headers,
      },
      body: body && JSON.stringify(body),
    }))

  for (const [index, origin] of origins.entries()) {
    const signUp = await call(origin, "/sign-up/email", {
      body: { name: "Fictional", email: `user${index}@example.invalid`, password: "fictional-password" },
    })
    assert.equal(signUp.status, 200, origin)
    const setCookie = signUp.headers.get("set-cookie")
    assert.doesNotMatch(setCookie, /domain=/i)
    const cookie = setCookie.split(";")[0]
    const { user } = await signUp.json()

    const viaHttp = await (await call(origin, "/token", { headers: { cookie } })).json()
    const viaServer = await auth.api.getToken({
      headers: new Headers({ host: new URL(origin).host, cookie }),
    })
    const jwks = await (await call(primary, "/jwks")).json()
    for (const { token } of [viaHttp, viaServer]) {
      const { payload } = await jwtVerify(token, createLocalJWKSet(jwks), {
        issuer: primary,
        audience: primary,
        requiredClaims: ["sub", "exp"],
      })
      assert.equal(payload.sub, user.id)
      assert.equal(payload.id, user.id)
      assert.equal(payload.email, user.email)
      assert.equal(payload.role, "seller")
    }

    const social = await call(origin, "/sign-in/social", {
      body: { provider: "google", callbackURL: "/en" },
    })
    const { url } = await social.json()
    assert.equal(new URL(url).searchParams.get("redirect_uri"), `${origin}/api/auth/callback/google`)
  }

  const foreign = await call(primary, "/sign-in/email", {
    body: { email: "user0@example.invalid", password: "fictional-password" },
    headers: { origin: "https://attacker.invalid", cookie: "x=1" },
  })
  assert.equal(foreign.status, 403)
})
