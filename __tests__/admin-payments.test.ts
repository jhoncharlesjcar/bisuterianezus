// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { createHmac } from "node:crypto"
import { POST as checkout } from "@/app/api/orders/route"
import { GET as availability, POST as session } from "@/app/api/payments/izypay/session/route"
import { POST as ipn } from "@/app/api/payments/izypay/ipn/route"
import { POST as verify } from "@/app/api/payments/izypay/verify/route"
import { POST as cancel } from "@/app/api/orders/[id]/cancel/route"
import { GET as details } from "@/app/api/orders/[id]/route"
import { GET as check } from "@/app/api/admin/check/route"
import { GET as list, PUT as update, DELETE as archive } from "@/app/api/admin/orders/route"
import { POST as createProduct } from "@/app/api/admin/products/route"
import { signOrderToken } from "@/lib/order-token"

vi.mock("server-only", () => ({}))
vi.mock("next/server", async importOriginal => ({
  ...await importOriginal<typeof import("next/server")>(), after: (fn: () => void) => fn(),
}))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("@/lib/supabase/server", () => ({ createClient: () => db }))
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => db }))
vi.mock("@/lib/rate-limit", () => ({ checkRateLimit: () => ({ success: true }), getClientIp: () => "127.0.0.1" }))
vi.mock("@/lib/audit-utils", () => ({ logAuditAction: vi.fn() }))
vi.mock("@/lib/whatsapp-server", () => ({
  sendWhatsAppConfirmation: vi.fn(async () => undefined),
  sendWhatsAppShippingUpdate: vi.fn(async () => ({ mode: "mock" })),
}))
import { sendWhatsAppConfirmation, sendWhatsAppShippingUpdate } from "@/lib/whatsapp-server"

const id = "00000000-0000-4000-8000-000000000001"
const params = { params: Promise.resolve({ id }) }
const url = "http://localhost/"
const post = (body: unknown) => new NextRequest(url, { method: "POST", body: JSON.stringify(body),
  headers: { "content-type": "application/json" } })
const gateway = vi.fn()
type Row = Record<string, unknown>
let order: Row, role: Row | null, user: { id: string } | null
let count: number | null, writeFailure: "error" | "conflict" | null
let products: Row[]

// Minimal in-memory tables. Conditional updates apply to the current row at write time.
const db = {
  auth: { getUser: () => ({ data: { user } }) },
  rpc: vi.fn((name: string, payload: { order_payload: Row }) => {
    if (name === "release_expired_stock_reservations") return {}
    if (name !== "create_order_transactional") throw Error(name)
    Object.assign(order, payload.order_payload)
    return { data: order }
  }),
  from(table: string) {
    let changes: Row | undefined, inserted: Row | undefined
    const filters: Row = {}
    function execute(single = false) {
      if (table === "admin_roles") return { data: role, count, error: count === null ? { code: "offline" } : null }
      if (table === "site_config") return { data: null }
      if (table === "order_items") return { data: [{ product_name: "Anillo", quantity: 1 }] }
      if (table !== "orders" && table !== "products") throw Error(table)
      if (inserted) products.push(inserted)
      const rows = inserted ? [inserted] : table === "orders" ? [order] : products
      const selected = rows.filter(row => Object.keys(filters).every(key => row[key] === filters[key]))
      if (changes && writeFailure) return { data: null, error: writeFailure === "error" ? { code: "offline" } : null }
      if (changes) selected.forEach(row => Object.assign(row, changes))
      return { data: single ? (selected[0] ? { ...selected[0] } : null) : selected, count: selected.length }
    }
    return {
      select() { return this }, order() { return this }, range() { return this }, in() { return this }, like() { return this },
      eq(k: string, v: unknown) { filters[k] = v; return this },
      is(k: string, v: unknown) { filters[k] = v; return this },
      update(row: Row) { changes = row; return this },
      insert(row: Row) { inserted = row; return this },
      single: () => execute(true), maybeSingle: () => execute(true),
      then: (resolve: (value: unknown) => void) => resolve(execute()),
    }
  },
}

const checkoutData = {
  items: [{ product_id: "ring", quantity: 1 }], total: 1,
  shipping_full_name: "Cliente QA", shipping_email: "qa@example.invalid", shipping_phone: "000000000",
  shipping_city: "Lima", shipping_address_line1: "Dirección ficticia", payment_method: "izypay", accepted_terms: true,
}
function notification(fields: Row = {}, status = "PAID", browser = false) {
  const answer = JSON.stringify({ shopId: "QA", orderStatus: status,
    orderDetails: { mode: "TEST", orderId: order.order_number, orderTotalAmount: 5010, orderCurrency: "PEN", ...fields },
    transactions: [{ uuid: "qa-tx" }] })
  const hash = createHmac("sha256", browser ? "qa-browser" : "qa-rest").update(answer).digest("hex")
  return new NextRequest(url, { method: "POST", body: new URLSearchParams({
    "kr-answer": answer, "kr-hash": hash, "kr-hash-key": browser ? "sha256_hmac" : "password",
  }) })
}
const start = () => session(post({ orderId: id, token: signOrderToken(id) }))
beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal("fetch", gateway)
  for (const [key, value] of Object.entries({ IZYPAY_MODE: "TEST", IZYPAY_MERCHANT_ID: "QA",
    IZYPAY_CLIENT_SECRET: "qa-rest", IZYPAY_PUBLIC_KEY: "qa-public", IZYPAY_HMAC_KEY: "qa-browser",
    IZYPAY_API_URL: "https://gateway.invalid", ORDER_TOKEN_SECRET: "qa-only" })) vi.stubEnv(key, value)
  gateway.mockImplementation(async () => Response.json({ status: "SUCCESS", answer: { formToken: "qa-token" } }))
  user = null
  role = null
  count = 1
  writeFailure = null
  order = { id, order_number: "NZ-QA", total: 50.1, payment_status: "pending", payment_method: "izypay",
    status: "pending", archived_at: null, shipping_phone: "000000000" }
  products = [{ id: "ring", name: "Anillo", price: 500, is_deleted: false }]
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

describe("Izipay local", () => {
  it("prices a guest order from the catalog and starts a session in PEN", async () => {
    const response = await checkout(post(checkoutData))
    expect(response.status).toBe(200)
    const { orderId, token } = await response.json()
    const result = await session(post({ orderId, token }))
    expect(await result.json()).toEqual({ formToken: "qa-token", publicKey: "qa-public", orderNumber: order.order_number })
    expect(JSON.parse(gateway.mock.calls[0][1].body)).toMatchObject({ amount: 50000, currency: "PEN" })
    expect(sendWhatsAppConfirmation).not.toHaveBeenCalled()
  })
  it("requires a return key before reserving stock, without blocking existing IPNs", async () => {
    expect(await availability().json()).toEqual({ available: true })
    vi.stubEnv("IZYPAY_HMAC_KEY", "")
    expect(await availability().json()).toEqual({ available: false })
    expect((await checkout(post(checkoutData))).status).toBe(503)
    expect(db.rpc).not.toHaveBeenCalled()
    expect((await start()).status).toBe(503)
    expect(gateway).not.toHaveBeenCalled()
    expect((await ipn(notification())).status).toBe(200)
  })
  it("keeps offline methods available without the HMAC key", async () => {
    vi.stubEnv("IZYPAY_HMAC_KEY", "")
    expect((await checkout(post({ ...checkoutData, payment_method: "transferencia" }))).status).toBe(200)
    expect(gateway).not.toHaveBeenCalled()
  })
  it("rejects an unrelated session but accepts the signed-in buyer", async () => {
    user = { id: "buyer" }
    expect((await session(post({ orderId: id }))).status).toBe(403)
    order.user_id = user.id
    expect((await session(post({ orderId: id }))).status).toBe(200)
  })
  it.each([{ status: "cancelled" }, { payment_method: "transferencia" }, { payment_status: "paid" },
    { reserved_until: "2020-01-01" }, { payment_status: "refunded" }, { total: 0 }])("blocks session %j", async patch => {
    Object.assign(order, patch)
    expect((await start()).status).toBeGreaterThanOrEqual(400)
    expect(gateway).not.toHaveBeenCalled()
  })
  it("handles invalid replies and network outages", async () => {
    gateway.mockResolvedValueOnce(Response.json({ status: "SUCCESS" })).mockRejectedValueOnce(Error("offline"))
    expect((await start()).status).toBe(502)
    expect((await start()).status).toBe(502)
  })
  it("processes concurrent browser and IPN confirmations just once", async () => {
    const [a,b] = await Promise.all([verify(notification({}, "PAID", true)), ipn(notification())])
    expect(a.status).toBe(303)
    expect(a.headers.get("location")).toContain("pedido-confirmado?id=" + id + "&token=" + signOrderToken(id))
    expect(b.status).toBe(200)
    expect((await ipn(notification())).status).toBe(200)
    expect(order).toMatchObject({ payment_status: "paid", status: "processing" })
    expect(sendWhatsAppConfirmation).toHaveBeenCalledTimes(1)
  })
  it.each([{ orderCurrency: "USD" }, { orderTotalAmount: 5011 }, { orderPaidAmount: 2 }, { mode: "PRODUCTION" }])("rejects %j", async fields => {
    expect((await ipn(notification(fields))).status).toBe(400)
    expect(order.payment_status).toBe("pending")
  })
  it("keeps declined payments out of the confirmation page", async () => {
    const result = await verify(notification({}, "UNPAID", true))
    expect(result.headers.get("location")).toContain("/checkout?payment=failed")
    expect(order.payment_status).toBe("pending")
  })
  it("handles invalid requests without writing an order", async () => {
    expect((await ipn(post(null))).status).toBe(400)
    expect((await ipn(post({ krAnswer: "{}", krHash: "invalid", krHashKey: "password" }))).status).toBe(400)
    expect((await session(post(null))).status).toBe(400)
    expect(order.payment_status).toBe("pending")
  })
  it.each(["error", "conflict"] as const)("does not acknowledge failed persistence (%s)", async failure => {
    writeFailure = failure
    expect((await ipn(notification())).status).toBeGreaterThanOrEqual(500)
    expect(order.payment_status).toBe("pending")
    expect(sendWhatsAppConfirmation).not.toHaveBeenCalled()
  })
  it("cancels once, flags a late payment and protects paid orders", async () => {
    const close = async () => (await cancel(post({ token: signOrderToken(id) }), params)).json()
    expect(await close()).toEqual({ cancelled: true })
    expect(await close()).toEqual({ cancelled: false })
    order.archived_at = new Date().toISOString()
    expect((await ipn(notification())).status).toBe(200)
    expect(order.archived_at).toBeNull()
    expect(order.notes).toContain("Verifica disponibilidad")
    expect(await close()).toEqual({ cancelled: false })
  })
})

describe("panel con datos locales", () => {
  const orders = () => list(new Request(url))
  const change = (status: string) => update(post({ id, status }))
  beforeEach(() => {
    user = { id: "staff" }
    role = { role: "admin", permissions: ["orders"] }
  })
  it("denies anonymous and non-admin users", async () => {
    user = null
    expect((await check()).status).toBe(401)
    expect((await orders()).status).toBe(401)
    user = { id: "buyer" }
    role = null
    expect((await orders()).status).toBe(403)
  })
  it("keeps section permissions on lookup failure and checks individual orders", async () => {
    role = { role: "admin", permissions: ["products"] }
    count = null
    expect((await check()).status).toBe(200)
    expect((await orders()).status).toBe(403)
    expect((await details(new NextRequest(url), params)).status).toBe(403)
    expect((await createProduct(post({ name: "A", price: -1 }))).status).toBe(400)
  })
  it("supports first setup only with a confirmed empty super-admin list", async () => {
    count = 0
    expect((await (await check()).json()).access.bootstrap).toBe(true)
    count = 1
    expect((await (await check()).json()).access.capabilities).toEqual(["orders"])
    expect((await createProduct(post({}))).status).toBe(403)
  })
  it("lists, confirms, ships, delivers, archives and restores an order", async () => {
    expect((await (await orders()).json()).total).toBe(1)
    expect((await change("processing")).status).toBe(409)
    expect((await change("shipped")).status).toBe(409)
    expect((await archive(new Request(url + "?id=" + id))).status).toBe(409)
    await ipn(notification())
    expect((await change("shipped")).status).toBe(200)
    expect(sendWhatsAppShippingUpdate).toHaveBeenCalledTimes(1)
    expect((await change("delivered")).status).toBe(200)
    expect((await archive(new Request(url + "?id=" + id))).status).toBe(200)
    expect((await (await orders()).json()).total).toBe(0)
    expect((await archive(new Request(url + "?restore=1&id=" + id))).status).toBe(200)
    expect(order.archived_at).toBeNull()
  })
  it("creates a draft with a unique slug and rejects malformed prices and quantities", async () => {
    role = { role: "super_admin" }
    const draft = { name: "Collar de plata", price: "59.90", stock_quantity: "2", status: "draft" }
    for (const slug of ["collar-de-plata", "collar-de-plata-2"]) {
      const result = await createProduct(post(draft))
      expect(result.status).toBe(201)
      expect((await result.json()).product).toMatchObject({ slug, price: 59.9, stock_quantity: 2, status: "draft" })
    }
    expect((await createProduct(post({ ...draft, price: "59,90" }))).status).toBe(400)
    expect((await createProduct(post({ ...draft, stock_quantity: "2.5" }))).status).toBe(400)
    expect(products).toHaveLength(3)
  })
  it("prevents a stale update from dispatching a second notification", async () => {
    Object.assign(order, { status: "processing", payment_status: "paid" })
    writeFailure = "conflict"
    expect((await change("shipped")).status).toBe(409)
    expect(sendWhatsAppShippingUpdate).not.toHaveBeenCalled()
  })
})
