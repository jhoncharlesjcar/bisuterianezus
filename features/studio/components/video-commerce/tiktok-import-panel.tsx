'use client'
// features/studio/components/video-commerce/tiktok-import-panel.tsx
// "Desde TikTok": connects the store's TikTok account and lists its videos ranked by views,
// likes or date. "Usar" fills the video form, where the admin links the jewelry and saves.

import { useCallback, useEffect, useState } from 'react'
import { Loader, RefreshCw, Unplug, Eye, Heart, Check, ExternalLink, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useConfirm } from "@/components/admin/confirm-dialog"

export interface TikTokCandidate {
    id: string
    suggested_title: string
    share_url: string | null
    cover_image_url: string | null
    view_count: number
    like_count: number
    created_on_tiktok: string | null
    in_reels: boolean
}

interface Status {
    configured: boolean
    redirectUri: string | null
    connected: boolean
    account?: { name: string | null; avatarUrl: string | null }
    lastSyncedAt?: string | null
    lastSyncError?: string | null
    videos: TikTokCandidate[]
    error?: string
}

type Sort = 'views' | 'likes' | 'recent'

const compact = new Intl.NumberFormat('es-PE', { notation: 'compact', maximumFractionDigits: 1 })
const PAGE = 8

function timeAgo(iso?: string | null): string {
    if (!iso) return 'nunca'
    const min = Math.round((Date.now() - Date.parse(iso)) / 60000)
    if (min < 1) return 'hace un momento'
    if (min < 60) return `hace ${min} min`
    const h = Math.round(min / 60)
    if (h < 24) return `hace ${h} h`
    return `hace ${Math.round(h / 24)} d`
}

export function TikTokImportPanel({
    shownIds,
    onUse,
}: {
    shownIds: string[]
    onUse: (video: TikTokCandidate) => void
}) {
    const [confirm, confirmDialog] = useConfirm()
    const [status, setStatus] = useState<Status | null>(null)
    const [sort, setSort] = useState<Sort>('views')
    const [visible, setVisible] = useState(PAGE)
    const [busy, setBusy] = useState<'sync' | 'disconnect' | null>(null)
    const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

    const load = useCallback(async (s: Sort) => {
        try {
            const res = await fetch(`/api/admin/tiktok?sort=${s}`, { cache: 'no-store' })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'No se pudo leer el estado de TikTok.')
            setStatus(data)
        } catch (e) {
            setStatus({ configured: true, redirectUri: null, connected: false, videos: [], error: e instanceof Error ? e.message : String(e) })
        }
    }, [])

    useEffect(() => { void load(sort) }, [load, sort])

    // Result of the TikTok authorization, then a clean URL
    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const ok = params.get('tiktok') === 'connected'
        const err = params.get('tiktok_error')
        if (!ok && !err) return
        setNotice(ok ? { kind: 'ok', text: 'Cuenta de TikTok conectada.' } : { kind: 'error', text: err || 'No se pudo conectar.' })
        params.delete('tiktok'); params.delete('tiktok_error'); params.delete('module')
        const qs = params.toString()
        window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
    }, [])

    const sync = async () => {
        setBusy('sync'); setNotice(null)
        try {
            const res = await fetch('/api/admin/tiktok', { method: 'POST' })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'No se pudo sincronizar.')
            setNotice({ kind: 'ok', text: `${data.count} videos sincronizados.` })
        } catch (e) {
            setNotice({ kind: 'error', text: e instanceof Error ? e.message : String(e) })
        } finally {
            setBusy(null)
            void load(sort)
        }
    }

    const disconnect = async () => {
        if (!(await confirm({ title: "¿Desconectar la cuenta de TikTok?", description: "Los videos que ya están en Nezus Reels se quedan.", confirmLabel: "Desconectar" }))) return
        setBusy('disconnect'); setNotice(null)
        try {
            const res = await fetch('/api/admin/tiktok', { method: 'DELETE' })
            if (!res.ok) throw new Error('No se pudo desconectar.')
            setNotice({ kind: 'ok', text: 'Cuenta de TikTok desconectada.' })
        } catch (e) {
            setNotice({ kind: 'error', text: e instanceof Error ? e.message : String(e) })
        } finally {
            setBusy(null)
            void load(sort)
        }
    }

    const box = 'mx-4 p-3 bg-white/3 border border-white/6 rounded-lg'

    return (
        <div className="flex flex-col gap-2">
            {notice && (
                <div
                    role={notice.kind === 'error' ? 'alert' : 'status'}
                    className={cn(
                        'mx-4 text-[10px] p-2.5 rounded-lg border',
                        notice.kind === 'ok' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-red-500/10 border-red-500/20 text-red-400'
                    )}
                >
                    {notice.text}
                </div>
            )}

            {!status ? (
                <div className="flex items-center justify-center gap-1.5 py-5 text-[10px] text-white/35">
                    <Loader className="w-3 h-3 animate-spin" /> Cargando TikTok…
                </div>
            ) : status.error ? (
                <div role="alert" className={cn(box, 'text-[10px] text-red-400 flex gap-2')}>
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {status.error}
                </div>
            ) : !status.configured ? (
                <div className={cn(box, 'text-[10px] text-white/55 leading-relaxed space-y-2')}>
                    <p className="text-white/80 font-semibold">Conecta la cuenta de TikTok de la tienda</p>
                    <p>
                        Así aparecen aquí los videos de la cuenta ordenados por vistas, y eliges con un clic cuáles salen en Nezus Reels.
                        Falta crear la app de TikTok y agregar <code className="text-white/80">TIKTOK_CLIENT_KEY</code> y{' '}
                        <code className="text-white/80">TIKTOK_CLIENT_SECRET</code> en las variables del servidor.
                    </p>
                    {status.redirectUri && (
                        <p>
                            Redirect URI para la app:{' '}
                            <code className="text-white/80 break-all select-all">{status.redirectUri}</code>
                            {status.redirectUri.startsWith('http://') && (
                                <span className="block text-amber-400/80 mt-1">
                                    TikTok solo acepta direcciones https: registra la del sitio publicado (https://tu-dominio/api/admin/tiktok/callback).
                                </span>
                            )}
                        </p>
                    )}
                    <p className="text-white/35">Guía paso a paso: docs/integraciones/tiktok.md</p>
                </div>
            ) : !status.connected ? (
                <div className={cn(box, 'text-[10px] text-white/55 leading-relaxed space-y-2.5')}>
                    <p>Inicia sesión con la cuenta de TikTok de la tienda y acepta los permisos para leer su perfil y sus videos.</p>
                    <a
                        href="/api/admin/tiktok/connect"
                        className="w-full flex items-center justify-center gap-2 bg-white text-black h-8 rounded text-[10px] uppercase tracking-widest font-bold hover:bg-[#D4AF37] transition-colors"
                    >
                        Conectar cuenta de TikTok
                    </a>
                </div>
            ) : (
                <>
                    <div className={cn(box, 'flex items-center gap-2.5')}>
                        {status.account?.avatarUrl ? (
                            <img src={status.account.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover bg-white/10" />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-white/10" />
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-white/85 font-semibold truncate">{status.account?.name || 'Cuenta conectada'}</p>
                            <p className={cn('text-[9px] truncate', status.lastSyncError ? 'text-red-400' : 'text-white/35')} title={status.lastSyncError || undefined}>
                                {status.lastSyncError ? `Error: ${status.lastSyncError}` : `Sincronizado ${timeAgo(status.lastSyncedAt)} · cada día automáticamente`}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={sync}
                            disabled={busy !== null}
                            aria-label="Sincronizar ahora"
                            title="Sincronizar ahora"
                            className="w-7 h-7 rounded-md border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-white/25 disabled:opacity-40"
                        >
                            <RefreshCw className={cn('w-3.5 h-3.5', busy === 'sync' && 'animate-spin')} />
                        </button>
                        <button
                            type="button"
                            onClick={disconnect}
                            disabled={busy !== null}
                            aria-label="Desconectar TikTok"
                            title="Desconectar"
                            className="w-7 h-7 rounded-md border border-white/10 flex items-center justify-center text-white/60 hover:text-red-400 hover:border-red-400/40 disabled:opacity-40"
                        >
                            <Unplug className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    <div className="mx-4 flex items-center justify-between">
                        <label htmlFor="tiktok-sort" className="text-[9px] text-white/45 uppercase tracking-wider font-semibold">Ordenar</label>
                        <select
                            id="tiktok-sort"
                            value={sort}
                            onChange={(e) => { setSort(e.target.value as Sort); setVisible(PAGE) }}
                            className="bg-[#1c1c1e] border border-white/6 rounded px-2 py-1 text-[10px] text-white focus:outline-none focus:border-[#D4AF37]"
                        >
                            <option value="views">Más vistos</option>
                            <option value="likes">Más likes</option>
                            <option value="recent">Más recientes</option>
                        </select>
                    </div>

                    {status.videos.length === 0 ? (
                        <p className="mx-4 text-[10px] text-white/35 py-3 text-center">
                            Aún no hay videos. Pulsa sincronizar o publica en TikTok.
                        </p>
                    ) : (
                        <ul className="mx-4 flex flex-col gap-1.5">
                            {status.videos.slice(0, visible).map((v) => {
                                const shown = v.in_reels || shownIds.includes(v.id)
                                return (
                                    <li key={v.id} className="flex items-center gap-2.5 bg-white/3 border border-white/6 rounded-lg p-1.5">
                                        <div className="w-10 h-14 rounded bg-white/5 overflow-hidden shrink-0">
                                            {v.cover_image_url && (
                                                <img
                                                    src={v.cover_image_url}
                                                    alt=""
                                                    loading="lazy"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                                                />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[10px] text-white/85 line-clamp-2 leading-snug">{v.suggested_title}</p>
                                            <p className="text-[9px] text-white/40 mt-0.5 flex items-center gap-2">
                                                <span className="flex items-center gap-0.5"><Eye className="w-2.5 h-2.5" />{compact.format(v.view_count)}</span>
                                                <span className="flex items-center gap-0.5"><Heart className="w-2.5 h-2.5" />{compact.format(v.like_count)}</span>
                                                {v.share_url && (
                                                    <a href={v.share_url} target="_blank" rel="noopener noreferrer" className="hover:text-white/70" aria-label="Ver en TikTok">
                                                        <ExternalLink className="w-2.5 h-2.5" />
                                                    </a>
                                                )}
                                            </p>
                                        </div>
                                        {shown ? (
                                            <span className="text-[9px] text-emerald-400 flex items-center gap-1 shrink-0 pr-1">
                                                <Check className="w-3 h-3" /> En Reels
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => onUse(v)}
                                                disabled={!v.share_url}
                                                title={v.share_url ? 'Llevar este video al formulario para vincular joyas' : 'TikTok no dio el enlace de este video'}
                                                className="h-7 px-2.5 rounded bg-[#D4AF37] text-black text-[9px] font-bold uppercase tracking-wider hover:bg-[#C9A84C] disabled:opacity-40 shrink-0"
                                            >
                                                Usar
                                            </button>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    )}

                    {status.videos.length > visible && (
                        <button
                            type="button"
                            onClick={() => setVisible((n) => n + PAGE)}
                            className="mx-4 text-[10px] text-white/50 hover:text-white py-1.5"
                        >
                            Ver más ({status.videos.length - visible})
                        </button>
                    )}
                </>
            )}
            {confirmDialog}
        </div>
    )
}
