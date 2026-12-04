import { NextResponse, after } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { hasAdminArea, getCurrentUser } from "@/lib/admin-utils"
import { logAuditAction } from "@/lib/audit-utils"
import { checkPayloadSize } from "@/lib/security-utils"
import { z } from "zod"

export const dynamic = 'force-dynamic'

const TIKTOK_REGEX = /^(https?:\/\/)?(www\.)?tiktok\.com\/@[a-zA-Z0-9_.-]+\/video\/([0-9]+)/
const REELS_REGEX = /^(https?:\/\/)?(www\.)?instagram\.com\/(?:reel|reels)\/([a-zA-Z0-9_-]+)/
const SHORTS_REGEX = /^(https?:\/\/)?(www\.)?(?:youtube\.com\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]+)/

function extractExternalId(url: string, source: string): string | null {
    if (source === 'tiktok') {
        const match = url.trim().match(TIKTOK_REGEX)
        return match ? match[3] : null
    }
    if (source === 'reels') {
        const match = url.trim().match(REELS_REGEX)
        return match ? match[3] : null
    }
    if (source === 'shorts') {
        const match = url.trim().match(SHORTS_REGEX)
        return match ? match[3] : null
    }
    if (source === 'custom') {
        return "custom-" + Math.random().toString(36).substring(2, 10)
    }
    return null
}

// GET - List all videos for admin CMS
export async function GET(request: Request) {
    try {
        if (!checkPayloadSize(request, 10 * 1024)) {
            return NextResponse.json({ error: "Payload too large" }, { status: 413 })
        }

        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await hasAdminArea(supabase, "content")
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const { data: dbVideos, error } = await supabase
            .from("videos")
            .select(`
                *,
                video_products (
                    sort_order,
                    product:products (id, name, price, stock_quantity)
                )
            `)
            .order("created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ videos: dbVideos || [] })
    } catch (error) {
        console.error("Error listing admin videos:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// POST - Create a new video and optionally link products
export async function POST(request: Request) {
    try {
        // A04: Limit payload to 256KB
        if (!checkPayloadSize(request, 256 * 1024)) {
            return NextResponse.json({ error: "Payload too large" }, { status: 413 })
        }

        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await hasAdminArea(supabase, "content")
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const videoCreateSchema = z.object({
            title: z.string().min(3, "El título debe tener al menos 3 caracteres").max(150, "El título no puede exceder 150 caracteres"),
            source: z.enum(['tiktok', 'reels', 'shorts', 'custom']),
            video_url: z.string().url("URL de video no válida"),
            // Optional for TikTok / Reels / Shorts: their player shows the video itself.
            // A link to the video page is not an image, so it is refused.
            thumbnail_url: z.string().trim().max(500).optional().default("")
                .refine((v) => !/(?:tiktok\.com|instagram\.com|youtube\.com|youtu\.be)\//i.test(v), "La miniatura debe ser una imagen, no el enlace del video"),
            status: z.enum(['draft', 'published', 'archived']).optional().default('draft'),
            publish_at: z.string().optional(),
            product_ids: z.array(z.string().uuid("ID de producto inválido")).max(5, "Máximo 5 productos vinculados").optional(),
        })

        const body = await request.json()
        const result = videoCreateSchema.safeParse(body)
        if (!result.success) {
            const formattedErrors = result.error.errors.map(err => err.message).join(", ")
            return NextResponse.json({ error: `Datos inválidos: ${formattedErrors}` }, { status: 400 })
        }
        const { title, source, video_url, thumbnail_url, status, publish_at, product_ids } = result.data

        if (source === "custom" && !thumbnail_url) {
            return NextResponse.json({ error: "Datos inválidos: la miniatura es obligatoria para videos propios" }, { status: 400 })
        }

        const extId = extractExternalId(video_url, source)
        if (!extId) {
            return NextResponse.json({ error: `URL de video no válida para la plataforma: ${source}` }, { status: 400 })
        }

        // Insert video
        const { data: video, error: videoError } = await supabase
            .from("videos")
            .insert({
                title,
                source,
                video_url,
                external_id: extId,
                thumbnail_url,
                status: status || "draft",
                publish_at: publish_at || new Date().toISOString()
            })
            .select()
            .single()

        if (videoError) {
            return NextResponse.json({ error: videoError.message }, { status: 500 })
        }

        // Optionally link products
        if (Array.isArray(product_ids) && product_ids.length > 0) {
            const links = product_ids.slice(0, 5).map((prodId: string, index: number) => ({
                video_id: video.id,
                product_id: prodId,
                sort_order: index + 1
            }))

            const { error: linkError } = await supabase
                .from("video_products")
                .insert(links)

            if (linkError) {
                return NextResponse.json({ error: `Video creado, pero falló vinculación: ${linkError.message}` }, { status: 207 })
            }
        }

        after(async () => {
            await logAuditAction({
                user_id: user.id,
                action: "CREATE",
                entity_type: "CONFIG",
                entity_id: video.id,
                details: JSON.stringify({ title: video.title })
            })
        })

        return NextResponse.json({ video }, { status: 201 })
    } catch (error) {
        console.error("Error creating video:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// DELETE - Delete a video
export async function DELETE(request: Request) {
    try {
        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await hasAdminArea(supabase, "content")
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")

        if (!id) {
            return NextResponse.json({ error: "ID de video requerido" }, { status: 400 })
        }

        const { error } = await supabase
            .from("videos")
            .delete()
            .eq("id", id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        after(async () => {
            await logAuditAction({
                user_id: user.id,
                action: "DELETE",
                entity_type: "CONFIG",
                entity_id: id
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting video:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
