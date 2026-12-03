import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

const schema = z.object({
    email: z.string().trim().toLowerCase().email().max(255),
    productId: z.string().trim().min(1).max(100),
    productName: z.string().trim().max(255).optional(),
})

// POST - Registro en la lista VIP de productos "Próximamente"
export async function POST(request: NextRequest) {
    try {
        const ip = getClientIp(request)
        const rateLimit = await checkRateLimit(`waitlist:${ip}`, { maxRequests: 5, windowSeconds: 60 })
        if (!rateLimit.success) {
            return NextResponse.json({ error: "Demasiados intentos. Intenta de nuevo en un minuto." }, { status: 429 })
        }

        const parsed = schema.safeParse(await request.json().catch(() => null))
        if (!parsed.success) {
            return NextResponse.json({ error: "Correo o producto inválido" }, { status: 400 })
        }

        const { email, productId, productName } = parsed.data
        const { error } = await createAdminClient()
            .from("waitlist_signups")
            .upsert(
                { email, product_id: productId, product_name: productName ?? null },
                { onConflict: "email,product_id", ignoreDuplicates: true }
            )

        if (error) {
            console.error("[WAITLIST] Error guardando registro:", error.message)
            return NextResponse.json({ error: "No pudimos registrar tu correo" }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("[WAITLIST] Error:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
