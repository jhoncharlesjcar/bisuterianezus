'use client'

import { useState, useEffect, useRef } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { StudioVideo } from '@/features/studio/types/studio.types'
import { Plus, Trash2, ShoppingBag, Loader, Film, Sparkles, Check, Link } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { TikTokImportPanel, type TikTokCandidate } from './tiktok-import-panel'
import { useConfirm } from "@/components/admin/confirm-dialog"

function SectionHeader({ children }: { children: React.ReactNode }) {
    return (
        <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
            {children}
        </p>
    )
}

export function VideoCommerceBuilder() {
    const [confirm, confirmDialog] = useConfirm()
    const { studioVideos, setStudioVideos, addStudioVideo, deleteStudioVideo } = useStudioStore()
    const [products, setProducts] = useState<any[]>([])
    const [loadingVideos, setLoadingVideos] = useState(true)
    const [loadingProducts, setLoadingProducts] = useState(true)

    // Form State
    const [title, setTitle] = useState('')
    const [source, setSource] = useState<'tiktok' | 'reels' | 'shorts' | 'custom'>('tiktok')
    const [videoUrl, setVideoUrl] = useState('')
    const [thumbnailUrl, setThumbnailUrl] = useState('')
    const [status, setStatus] = useState<'draft' | 'published'>('draft')
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const formRef = useRef<HTMLFormElement>(null)

    // A video picked from the TikTok account fills the form; the admin links jewelry and saves
    const pickTikTokVideo = (v: TikTokCandidate) => {
        setError(null)
        setTitle(v.suggested_title)
        setSource('tiktok')
        setVideoUrl(v.share_url || '')
        setThumbnailUrl(v.cover_image_url || '')
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setTimeout(() => formRef.current?.querySelector<HTMLInputElement>('input')?.focus(), 350)
    }

    // Load initial data
    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const res = await fetch('/api/admin/videos')
                const data = await res.json()
                if (data.videos) {
                    setStudioVideos(data.videos)
                }
            } catch (err) {
                console.error("Failed to load studio videos:", err)
            } finally {
                setLoadingVideos(false)
            }
        }

        const fetchProducts = async () => {
            try {
                const res = await fetch('/api/admin/products')
                const data = await res.json()
                if (data.products) {
                    setProducts(data.products)
                }
            } catch (err) {
                console.error("Failed to load products for video linking:", err)
            } finally {
                setLoadingProducts(false)
            }
        }

        fetchVideos()
        fetchProducts()
    }, [setStudioVideos])

    // Create video action
    const handleAddVideo = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setSubmitting(true)

        if (!title || !videoUrl || !source || (source === 'custom' && !thumbnailUrl)) {
            setError("Por favor completa todos los campos requeridos.")
            setSubmitting(false)
            return
        }
        if (/(?:tiktok\.com|instagram\.com|youtube\.com|youtu\.be)\//i.test(thumbnailUrl)) {
            setError("La miniatura debe ser una imagen (.webp, .jpg), no el enlace del video. Déjala vacía para TikTok, Reels o Shorts.")
            setSubmitting(false)
            return
        }

        try {
            const res = await fetch('/api/admin/videos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    source,
                    video_url: videoUrl,
                    thumbnail_url: thumbnailUrl,
                    status,
                    product_ids: selectedProductIds
                })
            })

            const data = await res.json()
            if (!res.ok) {
                throw new Error(data.error || "Ocurrió un error inesperado.")
            }

            // Success: update Zustand state
            const newVideo: StudioVideo = {
                id: data.video.id,
                title: data.video.title,
                source: data.video.source,
                video_url: data.video.video_url,
                external_id: data.video.external_id,
                thumbnail_url: data.video.thumbnail_url,
                status: data.video.status,
                publish_at: data.video.publish_at,
                product_ids: selectedProductIds
            }

            addStudioVideo(newVideo)

            // Reset form
            setTitle('')
            setVideoUrl('')
            setThumbnailUrl('')
            setStatus('draft')
            setSelectedProductIds([])
        } catch (err: any) {
            setError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    // Delete video action
    const handleDelete = async (id: string) => {
        if (!(await confirm({ title: "¿Eliminar este video?", description: "Dejará de mostrarse en Nezus Reels. Esta acción no se puede deshacer.", confirmLabel: "Eliminar video", tone: "danger" }))) return

        try {
            const res = await fetch(`/api/admin/videos?id=${id}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                deleteStudioVideo(id)
            } else {
                const data = await res.json()
                toast.error(data.error || "No se pudo eliminar el video.")
            }
        } catch (err) {
            console.error("Error deleting video:", err)
        }
    }

    const toggleProductSelection = (productId: string) => {
        setSelectedProductIds(prev => {
            if (prev.includes(productId)) {
                return prev.filter(id => id !== productId)
            }
            if (prev.length >= 5) {
                toast.error("Puedes vincular un máximo de 5 joyas por video.")
                return prev
            }
            return [...prev, productId]
        })
    }

    return (
        <div className="pb-8">
            <SectionHeader>Desde TikTok</SectionHeader>
            <TikTokImportPanel
                shownIds={studioVideos.filter((v) => v.source === 'tiktok').map((v) => v.external_id)}
                onUse={pickTikTokVideo}
            />

            <SectionHeader>Agregar Video de Campaña</SectionHeader>

            <form ref={formRef} onSubmit={handleAddVideo} className="flex flex-col gap-3 px-4 py-2">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] p-2.5 rounded-lg">
                        {error}
                    </div>
                )}

                <div>
                    <label htmlFor="video-titulo-del-video" className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">
                        Título del Video *
                    </label>
                    <input id="video-titulo-del-video"
                        type="text"
                        placeholder="Ej. Colección Verano - Aretes Mandala"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-all"
                        required
                    />
                </div>

                <div className="flex gap-3">
                    <div className="flex-1">
                        <label htmlFor="video-origen-plataforma" className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">
                            Origen / Plataforma
                        </label>
                        <select id="video-origen-plataforma"
                            value={source}
                            onChange={(e) => setSource(e.target.value as any)}
                            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-all"
                        >
                            <option value="tiktok">TikTok Video</option>
                            <option value="reels">Instagram Reel</option>
                            <option value="shorts">YouTube Short</option>
                            <option value="custom">Video Propio (URL Directa)</option>
                        </select>
                    </div>

                    <div className="w-[100px]">
                        <label htmlFor="video-estado" className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">
                            Estado
                        </label>
                        <select id="video-estado"
                            value={status}
                            onChange={(e) => setStatus(e.target.value as any)}
                            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-all"
                        >
                            <option value="draft">Borrador</option>
                            <option value="published">Publicado</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="video-enlace-de-video-url" className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">
                        Enlace de Video (URL) *
                    </label>
                    <input id="video-enlace-de-video-url"
                        type="url"
                        placeholder={
                            source === 'tiktok' ? "https://www.tiktok.com/@usuario/video/..." :
                            source === 'reels' ? "https://www.instagram.com/reel/..." :
                            source === 'shorts' ? "https://www.youtube.com/shorts/..." :
                            "https://mi-servidor.com/video.mp4"
                        }
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-all font-mono"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="video-url-de-miniatura-webp" className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">
                        URL de Miniatura (WebP) {source === 'custom' ? '*' : '(opcional)'}
                    </label>
                    <input id="video-url-de-miniatura-webp"
                        type="text"
                        placeholder="/images/lookbook/portada.webp"
                        value={thumbnailUrl}
                        onChange={(e) => setThumbnailUrl(e.target.value)}
                        className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-all font-mono"
                        required={source === 'custom'}
                    />
                    {source !== 'custom' && (
                        <p className="text-[9px] text-white/55 mt-1">Para {source === 'tiktok' ? 'TikTok' : source === 'reels' ? 'Reels' : 'Shorts'} no hace falta: la tienda muestra el video. Si pones una, que sea una imagen, no el enlace.</p>
                    )}
                </div>

                {/* Product Multi-selector */}
                <div className="mt-1">
                    <p id="video-joyas" className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">
                        Vincular Joyas (Máx. 5)
                    </p>
                    <div role="group" aria-labelledby="video-joyas" className="bg-[#1c1c1e] border border-white/6 rounded-lg max-h-36 overflow-y-auto scrollbar-thin p-1 flex flex-col gap-1">
                        {loadingProducts ? (
                            <div className="flex items-center justify-center py-4 text-[10px] text-white/55 gap-1.5">
                                <Loader className="w-3 h-3 animate-spin" />
                                Cargando joyas...
                            </div>
                        ) : products.length === 0 ? (
                            <div className="text-center py-4 text-[10px] text-white/55">
                                No se encontraron productos.
                            </div>
                        ) : (
                            products.map((product) => {
                                const isSelected = selectedProductIds.includes(product.id)
                                return (
                                    <button
                                        type="button"
                                        key={product.id}
                                        onClick={() => toggleProductSelection(product.id)}
                                        className={cn(
                                            "w-full px-2 py-1.5 rounded flex items-center justify-between text-left text-[10px] transition-colors",
                                            isSelected ? "bg-[#D4AF37]/10 text-white" : "text-white/60 hover:bg-white/5"
                                        )}
                                    >
                                        <span className="truncate">{product.name}</span>
                                        {isSelected && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                                    </button>
                                )
                            })
                        )}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-8 mt-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[#D4AF37] hover:text-white transition-colors disabled:opacity-50"
                >
                    {submitting ? (
                        <Loader className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                        <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar Video</span>
                        </>
                    )}
                </button>
            </form>

            <SectionHeader>Videos en la Campaña ({studioVideos.length})</SectionHeader>

            <div className="px-4 py-2 flex flex-col gap-2">
                {loadingVideos ? (
                    <div className="flex items-center justify-center py-8 text-[10px] text-white/55 gap-1.5">
                        <Loader className="w-3.5 h-3.5 animate-spin" />
                        Cargando catálogo...
                    </div>
                ) : studioVideos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center gap-2 border border-dashed border-white/6 rounded-xl bg-white/3">
                        <Film className="w-5 h-5 text-white/20" />
                        <p className="text-[10px] text-white/55">No hay videos en la campaña</p>
                    </div>
                ) : (
                    studioVideos.map((video) => (
                        <div
                            key={video.id}
                            className="bg-[#1c1c1e] border border-white/6 rounded-xl p-3 flex items-start justify-between gap-3 group/item"
                        >
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                                        video.status === 'published' ? "bg-green-500/15 text-green-400" : "bg-yellow-500/15 text-yellow-400"
                                    )}>
                                        {video.status === 'published' ? 'Publicado' : 'Borrador'}
                                    </span>
                                    <span className="text-[7.5px] font-bold uppercase px-1 bg-white/5 text-white/55 rounded">{video.source}</span>
                                    <span className="text-[8px] font-mono text-white/55 truncate">ID: {video.external_id}</span>
                                </div>
                                <h4 className="text-white text-[11px] font-medium mt-1 truncate">{video.title}</h4>
                                <div className="flex items-center gap-1.5 mt-1 text-[9px] text-white/55">
                                    <ShoppingBag className="w-3 h-3 text-[#D4AF37]" />
                                    <span>{video.product_ids?.length || 0} joyas vinculadas</span>
                                </div>
                            </div>

                            <button
                                onClick={() => handleDelete(video.id)}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 hover:text-red-400 text-white/55 transition-colors"
                                title="Eliminar video"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))
                )}
            </div>
            {confirmDialog}
        </div>
    )
}
