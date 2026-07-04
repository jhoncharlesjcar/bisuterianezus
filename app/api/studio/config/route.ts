// app/api/studio/config/route.ts
// Endpoint that the storefront reads to get the active Studio config.

import { NextResponse } from 'next/server'
import { getPublishedConfig } from '@/features/studio/actions/config.actions'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const config = await getPublishedConfig()
    return NextResponse.json(config, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Failed to load studio config' }, { status: 500 })
  }
}
