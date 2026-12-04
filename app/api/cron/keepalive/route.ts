import { NextResponse } from "next/server"
import { createPublicClient } from "@/lib/supabase/server"

// Señal de vida: el plan gratuito de Supabase pausa el proyecto tras 7 días sin actividad.
// Vercel Cron llama aquí una vez al día (vercel.json) y se hace una lectura real a la base
// por la API de Supabase, que cuenta como actividad. Requiere CRON_SECRET en Vercel.

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) {
    console.error("CRON_SECRET is not configured. Keepalive cron is disabled.")
    return NextResponse.json({ error: "Cron no configurado" }, { status: 500 })
  }
  if (request.headers.get("Authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const started = Date.now()
  try {
    const supabase = createPublicClient()
    const { error } = await supabase.from("products").select("id").limit(1)
    const ms = Date.now() - started
    if (error) {
      console.error("Keepalive: Supabase respondió con error:", error.message)
      return NextResponse.json({ ok: false, ms, error: error.message }, { status: 503 })
    }
    return NextResponse.json({ ok: true, ms, at: new Date().toISOString() })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error("Keepalive: no se pudo contactar a Supabase:", message)
    return NextResponse.json({ ok: false, ms: Date.now() - started, error: message }, { status: 503 })
  }
}
