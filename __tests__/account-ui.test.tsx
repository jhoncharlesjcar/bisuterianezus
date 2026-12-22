import React, { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import LoginPage from "@/app/login/page"
import RegisterPage from "@/app/registro/page"
import ProfilePage from "@/app/perfil/page"
import { WishlistProvider } from "@/lib/wishlist-context"

const auth = {
  user: { id: "qa", email: "qa@example.invalid" },
  profile: { full_name: "Cliente Local", phone: "" },
  loading: false,
  signIn: vi.fn(), signUp: vi.fn(), updateProfile: vi.fn(),
}
const router = { push: vi.fn() }
const orders = vi.fn(), favorites = vi.fn(), toast = vi.fn()
let query: URLSearchParams
vi.mock("next/navigation", () => ({ useRouter: () => router, useSearchParams: () => query }))
vi.mock("@/lib/auth-context", () => ({ useAuth: () => auth }))
vi.mock("@/hooks/use-site-config", () => ({ useBusinessWhatsApp: () => "000000000" }))
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }))
vi.mock("@/components/layout/header", () => ({ Header: () => null }))
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      select: () => ({
        eq: table === "wishlists" ? favorites : () => ({ order: orders }),
      }),
    }),
  }),
}))

let root: Root, host: HTMLDivElement
beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("React", React)
  vi.stubGlobal("localStorage", { getItem: () => null })
  vi.stubGlobal("matchMedia", () => ({ matches: true, addListener() {}, removeListener() {} }))
  host = document.createElement("div")
  document.body.appendChild(host)
  root = createRoot(host)
  query = new URLSearchParams()
  orders.mockResolvedValue({ data: [] })
  favorites.mockResolvedValue({ data: [] })
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const render = async (ui: ReactNode) => act(async () => root.render(ui))
const profile = () => render(<WishlistProvider><ProfilePage /></WishlistProvider>)
const input = (id: string) => host.querySelector<HTMLInputElement>("#" + id)!
const click = async (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click())
const submit = () => click('button[type="submit"]')
const alertText = () => host.querySelector('[role="alert"]')?.textContent
const fill = async (fields: Record<string, string>) => act(async () => {
  for (const [id, value] of Object.entries(fields)) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input(id), value)
    input(id).dispatchEvent(new Event("input", { bubbles: true }))
  }
})
const credentials = { email: auth.user.email, password: "example123" }

describe("acceso y registro", () => {
  it("asocia los avisos con los campos y enfoca el primer error", async () => {
    await render(<LoginPage />)
    await submit()
    expect(auth.signIn).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(input("email"))
    for (const id of ["email", "password"]) {
      expect(input(id).getAttribute("aria-invalid")).toBe("true")
      expect(input(id).getAttribute("aria-describedby")).toBe(id + "-error")
      expect(host.querySelector("#" + id + "-error")?.getAttribute("role")).toBe("alert")
    }
  })
  it("permite reintentar después de un fallo de red sin borrar el correo", async () => {
    auth.signIn.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ error: null })
    await render(<LoginPage />)
    await fill(credentials)
    await submit()
    expect(alertText()).toContain("conexión")
    expect(input("email").value).toBe(credentials.email)
    expect(host.querySelector("button[type=submit]:disabled")).toBeNull()
    await submit()
    expect(alertText()).toBeUndefined()
    expect(router.push).toHaveBeenCalledWith("/")
  })
  it("muestra un mensaje en español para credenciales incorrectas", async () => {
    auth.signIn.mockResolvedValue({ error: { code: "invalid_credentials" } })
    await render(<LoginPage />)
    await fill(credentials)
    await submit()
    expect(alertText()).toContain("incorrectos")
    expect(router.push).not.toHaveBeenCalled()
  })
  it("valida la confirmación y revela cada contraseña por separado", async () => {
    await render(<RegisterPage />)
    await fill({ ...credentials, fullName: "Cliente Local", confirmPassword: "incorrecta" })
    await click('[aria-controls="confirmPassword"]')
    expect(input("password").type).toBe("password")
    expect(input("confirmPassword").type).toBe("text")
    await submit()
    expect(alertText()).toContain("no coinciden")
    expect(auth.signUp).not.toHaveBeenCalled()
  })
  it("desactiva el botón durante el registro y evita mostrar errores técnicos", async () => {
    let finish!: (result: { error: Error }) => void
    auth.signUp.mockReturnValue(new Promise(resolve => { finish = resolve }))
    await render(<RegisterPage />)
    await fill({ ...credentials, fullName: "Cliente Local", confirmPassword: credentials.password })
    await submit()
    expect(host.querySelector("button[type=submit]:disabled")).toBeTruthy()
    await act(async () => finish({ error: new Error("Unexpected backend failure") }))
    expect(alertText()).toContain("No se pudo crear")
    expect(host.querySelector("button[type=submit]:disabled")).toBeNull()
  })
})

describe("mi cuenta", () => {
  it("mantiene los cambios sin guardar para un segundo intento", async () => {
    auth.updateProfile.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ error: null })
    await profile()
    expect(input("email").readOnly).toBe(true)
    await fill({ full_name: "Nombre editado" })
    await submit()
    expect(alertText()).toContain("guardar")
    expect(input("full_name").value).toBe("Nombre editado")
    await submit()
    expect(alertText()).toBeUndefined()
    expect(auth.updateProfile).toHaveBeenLastCalledWith({ full_name: "Nombre editado", phone: "" })
  })
  it("distingue un fallo de pedidos de una cuenta sin compras", async () => {
    query.set("tab", "pedidos")
    orders.mockResolvedValueOnce({ data: null, error: new Error("offline") })
    await profile()
    expect(alertText()).toContain("pedidos")
    expect(host.textContent).not.toContain("Pedidos (0)")
    expect(host.textContent).not.toContain("No tienes pedidos")
    await click('[role=tabpanel]:not([hidden]) button')
    expect(host.textContent).toContain("No tienes pedidos aún")
    expect(host.querySelector('a[href="/tienda"]')).toBeTruthy()
  })
  it("permite recuperar favoritos sin mostrar una lista vacía durante el fallo", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    query.set("tab", "wishlist")
    favorites.mockRejectedValueOnce(new Error("offline"))
    await profile()
    expect(alertText()).toContain("favoritos")
    expect(host.textContent).not.toContain("Favoritos (0)")
    await click('[role=tabpanel]:not([hidden]) button')
    expect(host.textContent).toContain("Tu lista de deseos está vacía")
    expect(favorites).toHaveBeenCalledTimes(2)
  })
})
