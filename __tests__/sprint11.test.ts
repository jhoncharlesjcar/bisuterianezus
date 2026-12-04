import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { AREA_IDS, RLS_TABLE_AREAS, can, resolveAccess, type AdminArea } from "@/lib/admin-access"

const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261210_rls_by_area.sql"), "utf8")

/** Every CREATE POLICY … ; statement with its table and the areas it asks for */
const policies = [...sql.matchAll(/CREATE POLICY "([^"]+)" ON public\.(\w+)([\s\S]*?);/g)].map((m) => ({
    name: m[1],
    table: m[2],
    body: m[3],
    areas: [...m[3].matchAll(/admin_has_area\('(\w+)'\)/g)].map((a) => a[1]),
}))

describe("Database policies by section", () => {
    it("guards every admin table with its own section, and only that one", () => {
        expect(policies.length).toBeGreaterThanOrEqual(30)
        for (const p of policies) {
            expect(p.areas.length, `${p.table} · ${p.name}`).toBeGreaterThan(0)
            expect(new Set(p.areas), `${p.table} · ${p.name}`).toEqual(new Set([RLS_TABLE_AREAS[p.table]]))
        }
        const covered = new Set(policies.map((p) => p.table))
        for (const table of Object.keys(RLS_TABLE_AREAS)) expect(covered.has(table), table).toBe(true)
    })

    it("no longer lets any admin row in, and drops the old profiles.role path", () => {
        for (const p of policies) {
            expect(p.body).not.toMatch(/FROM\s+(public\.)?admin_roles/i)
            expect(p.body).not.toMatch(/is_admin\(\)/)
        }
        const isAdmin = sql.match(/FUNCTION public\.is_admin\(\)[\s\S]*?\$\$([\s\S]*?)\$\$/)?.[1] ?? ""
        expect(isAdmin).toContain("admin_roles")
        expect(isAdmin).not.toContain("profiles")
    })

    it("keeps public reads for visitors", () => {
        const body = (table: string, name: string) => policies.find((p) => p.table === table && p.name === name)?.body ?? ""
        expect(body("products", "Only active products are public")).toMatch(/status = 'active' OR/)
        expect(body("product_variants", "Active variants are public")).toMatch(/is_active OR/)
        expect(sql).toMatch(/GRANT EXECUTE ON FUNCTION public\.admin_has_area\(TEXT\) TO anon, authenticated/)
    })
})

// Same rules as public.admin_has_area, written out to compare them with the panel's
function sqlHasArea(row: { role: string; permissions: string[] } | null, storeHasSuperAdmin: boolean, area: AdminArea) {
    if (!row) return false
    return (
        row.role === "super_admin" ||
        !storeHasSuperAdmin ||
        row.permissions.includes(area) ||
        (area === "customers" && row.permissions.includes("users"))
    )
}

describe("The database and the panel agree on who enters each section", () => {
    const rows = [
        null,
        { role: "super_admin", permissions: [] },
        { role: "admin", permissions: [] },
        { role: "admin", permissions: ["orders"] },
        { role: "admin", permissions: ["products", "orders", "users", "reviews", "coupons"] },
        { role: "admin", permissions: ["content", "claims", "audit"] },
    ]

    it("in every combination of role, sections and setup mode", () => {
        for (const row of rows) {
            for (const storeHasSuperAdmin of [false, true]) {
                const access = resolveAccess(row, storeHasSuperAdmin)
                for (const area of AREA_IDS) {
                    expect(sqlHasArea(row, storeHasSuperAdmin, area), `${JSON.stringify(row)} ${storeHasSuperAdmin} ${area}`).toBe(can(access, area))
                }
            }
        }
    })
})
