import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { timingSafeEqual } from 'crypto';

export async function POST(request: NextRequest) {
    try {
        // A05: Validar la firma del webhook de Supabase
        const signature = request.headers.get("x-supabase-signature");
        const webhookSecret = process.env.SUPABASE_WEBHOOK_SECRET;

        if (!webhookSecret) {
            // Si no hay secret configurado, rechazar en producción
            if (process.env.NODE_ENV === "production") {
                console.error("[REVALIDATE] SUPABASE_WEBHOOK_SECRET no configurado en producción");
                return NextResponse.json({ error: "Configuración de webhook incompleta" }, { status: 500 });
            }
            // En desarrollo, permitir sin secret (para testing local)
        } else {
            if (!signature) {
                console.warn("[REVALIDATE] Intento de revalidación sin firma");
                return NextResponse.json({ error: "Firma de webhook inválida" }, { status: 401 });
            }
            // Timing-safe comparison to prevent timing attacks
            const sigBuffer = Buffer.from(signature, "utf-8");
            const secretBuffer = Buffer.from(webhookSecret, "utf-8");
            if (sigBuffer.length !== secretBuffer.length || !timingSafeEqual(sigBuffer, secretBuffer)) {
                console.warn("[REVALIDATE] Intento de revalidación con firma inválida");
                return NextResponse.json({ error: "Firma de webhook inválida" }, { status: 401 });
            }
        }

        const body = await request.json();

        // Determinar qué invalidar basado en el cambio y correrlo en segundo plano
        after(() => {
            const table = body.table || "products";

            if (table === "categories") {
                revalidatePath("/api/categories", "page");
            } else if (table === "products") {
                revalidatePath("/", "page");
                revalidatePath("/tienda", "page");
                if (body.record?.slug) {
                    revalidatePath(`/producto/${body.record.slug}`, "page");
                }
            }
        });

        return NextResponse.json({ revalidated: true, now: Date.now() });
    } catch (err) {
        console.error("[REVALIDATE] Error:", (err as Error).message);
        return NextResponse.json({ message: "Error revalidating" }, { status: 500 });
    }
}
