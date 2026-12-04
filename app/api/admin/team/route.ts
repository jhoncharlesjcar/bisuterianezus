import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdminRoute } from "@/lib/admin-route"
import { applyTeamChange, listTeam } from "@/lib/team-server"
import { AREA_IDS } from "@/lib/admin-access"

export const dynamic = "force-dynamic"

// GET - Equipo del panel: quién entra y a qué secciones
export async function GET() {
    const auth = await requireAdminRoute("team")
    if ("error" in auth) return auth.error
    try {
        return NextResponse.json({ team: await listTeam(), me: auth.user.id, bootstrap: auth.access.bootstrap })
    } catch (error) {
        console.error("[ADMIN_TEAM_GET]", error)
        return NextResponse.json({ error: "No se pudo cargar el equipo" }, { status: 500 })
    }
}

const changeSchema = z.object({
    user_id: z.string().uuid("Usuario inválido"),
    role: z.enum(["admin", "super_admin"]).nullable(),
    permissions: z.array(z.enum(AREA_IDS as [string, ...string[]])).optional(),
})

// PUT - Cambiar rol y permisos, o quitar el acceso (role: null)
export async function PUT(request: Request) {
    const auth = await requireAdminRoute("team")
    if ("error" in auth) return auth.error

    const parsed = changeSchema.safeParse(await request.json().catch(() => ({})))
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.errors.map((e) => e.message).join(", ") }, { status: 400 })
    }
    const problem = await applyTeamChange({
        actor: { id: auth.user.id, access: auth.access },
        targetId: parsed.data.user_id,
        nextRole: parsed.data.role,
        permissions: parsed.data.permissions,
    })
    if (problem) return NextResponse.json({ error: problem }, { status: 400 })
    return NextResponse.json({ team: await listTeam() })
}
