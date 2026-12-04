import { describe, expect, it } from "vitest"
import {
  AREA_IDS,
  areaForPath,
  can,
  normalizePermissions,
  resolveAccess,
  teamChangeError,
  type TeamChange,
} from "@/lib/admin-access"

describe("Panel access", () => {
  it("keeps full access for every admin while nobody is super_admin", () => {
    const access = resolveAccess({ role: "admin", permissions: ["products"] }, false)!
    expect(access.bootstrap).toBe(true)
    expect(access.capabilities).toEqual([...AREA_IDS, "team"])
  })

  it("limits admins to their areas once there is a super_admin", () => {
    const access = resolveAccess({ role: "admin", permissions: ["orders", "products", "hack"] }, true)!
    expect(access.capabilities).toEqual(["products", "orders"])
    expect(can(access, "products")).toBe(true)
    expect(can(access, "content")).toBe(false)
    expect(can(access, "team")).toBe(false)
  })

  it("gives super_admin every area and the team", () => {
    const access = resolveAccess({ role: "super_admin", permissions: [] }, true)!
    expect(access.isSuperAdmin).toBe(true)
    expect(can(access, "team")).toBe(true)
    expect(can(access, "audit")).toBe(true)
  })

  it("reads the permission names stored before roles existed", () => {
    expect(normalizePermissions(["products", "orders", "users", "reviews", "coupons"])).toEqual([
      "products",
      "orders",
      "coupons",
      "reviews",
      "customers",
    ])
    expect(normalizePermissions(null)).toEqual([])
  })

  it("denies anyone without an admin row", () => {
    expect(resolveAccess(null, true)).toBeNull()
    expect(can(null, "products")).toBe(false)
  })

  it("maps panel pages to their area", () => {
    expect(areaForPath("/admin")).toBeNull()
    expect(areaForPath("/admin/productos")).toBe("products")
    expect(areaForPath("/admin/studio/paginas")).toBe("content")
    expect(areaForPath("/admin/config")).toBe("content")
    expect(areaForPath("/admin/lista-vip")).toBe("customers")
    expect(areaForPath("/admin/equipo")).toBe("team")
    expect(areaForPath("/admin/productosx")).toBeNull()
  })
})

describe("Team rules", () => {
  const base: TeamChange = {
    actorId: "boss",
    actorIsSuperAdmin: true,
    storeHasSuperAdmin: true,
    targetId: "ana",
    targetRole: "admin",
    nextRole: "admin",
    superAdminCount: 1,
  }

  it("lets a super_admin manage others", () => {
    expect(teamChangeError(base)).toBeNull()
    expect(teamChangeError({ ...base, nextRole: null })).toBeNull()
    expect(teamChangeError({ ...base, nextRole: "super_admin" })).toBeNull()
  })

  it("stops admins from managing the team once roles are in use", () => {
    expect(teamChangeError({ ...base, actorIsSuperAdmin: false })).toContain("Solo un Super Admin")
  })

  it("never lets anyone change their own access, except to become the first super_admin", () => {
    expect(teamChangeError({ ...base, targetId: "boss", targetRole: "super_admin", nextRole: "admin" })).toContain("propio acceso")
    expect(
      teamChangeError({
        ...base,
        actorIsSuperAdmin: false,
        storeHasSuperAdmin: false,
        superAdminCount: 0,
        targetId: "boss",
        nextRole: "super_admin",
      }),
    ).toBeNull()
    expect(
      teamChangeError({ ...base, actorIsSuperAdmin: false, storeHasSuperAdmin: false, superAdminCount: 0, targetId: "boss", nextRole: null }),
    ).toContain("propio acceso")
  })

  it("keeps at least one super_admin", () => {
    expect(teamChangeError({ ...base, targetRole: "super_admin", nextRole: "admin", superAdminCount: 1 })).toContain("al menos un Super Admin")
    expect(teamChangeError({ ...base, targetRole: "super_admin", nextRole: null, superAdminCount: 2 })).toBeNull()
  })
})
