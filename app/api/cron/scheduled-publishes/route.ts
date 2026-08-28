import { NextResponse } from "next/server"
import { checkAndRunScheduledPublishes } from "@/features/studio/actions/publish.actions"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    // CRON_SECRET is REQUIRED — without it, the cron endpoint is inaccessible
    const cronSecret = process.env.CRON_SECRET
    if (!cronSecret) {
      console.error("CRON_SECRET is not configured. Cron endpoint is disabled.")
      return NextResponse.json({ error: "Cron no configurado" }, { status: 500 })
    }

    const authHeader = request.headers.get("Authorization")
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const result = await checkAndRunScheduledPublishes()
    return NextResponse.json({ 
      success: result.success, 
      message: `Ejecución de publicaciones programadas finalizada.`,
      executedCount: result.executedCount
    })
  } catch (error: any) {
    console.error("Error running scheduled publishes cron:", error?.message)
    return NextResponse.json({ 
      success: false, 
      error: error?.message || "Error interno del servidor" 
    }, { status: 500 })
  }
}
