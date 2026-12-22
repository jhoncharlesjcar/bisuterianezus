'use client'

import { useState, useEffect, useRef } from 'react'
import { ShoppingBag, ChevronRight, Check, Play, Volume2, VolumeX } from 'lucide-react'
import Image from 'next/image'
import { useCart } from '@/lib/cart-context'
import { useRouter } from "next/navigation"
import type { Product } from '@/lib/types'

interface VideoCardProps {
    video: {
        id: string
        title: string
        source: 'tiktok' | 'reels' | 'shorts' | 'custom'
        external_id: string
        video_url: string
        thumbnail_url: string
        products: Product[]
    }
}

// A link to the video page is not an image (it was being saved as the cover by mistake)
const SOCIAL_PAGE = /(?:tiktok\.com|instagram\.com|youtube\.com|youtu\.be)\//i

function coverOf(video: VideoCardProps['video']): string {
    if (video.thumbnail_url && !SOCIAL_PAGE.test(video.thumbnail_url)) return video.thumbnail_url
    if (video.source === 'shorts' && video.external_id) return `https://i.ytimg.com/vi/${video.external_id}/hqdefault.jpg`
    return ''
}

const TIKTOK_ORIGIN = 'https://www.tiktok.com'

/**
 * TikTok embed player. Browsers block autoplay with sound, and with controls=0 the player
 * shows no play button, so it stayed frozen on the first frame. It now loads when the card
 * gets close to the screen, plays muted while visible, pauses when it leaves, and has a
 * sound button. Commands go through the player's postMessage API; the player only accepts
 * them when loaded with autoplay=1 (with autoplay=0 it never reports ready).
 */
function TikTokPlayer({ id, title, cover }: { id: string; title: string; cover: string }) {
    const wrapRef = useRef<HTMLDivElement>(null)
    const frameRef = useRef<HTMLIFrameElement>(null)
    const [mounted, setMounted] = useState(false)
    const [visible, setVisible] = useState(false)
    const [ready, setReady] = useState(false)
    const [muted, setMuted] = useState(true)
    const [started, setStarted] = useState(false)
    const [reducedMotion, setReducedMotion] = useState(false)
    const [userPlay, setUserPlay] = useState(false)
    const playingRef = useRef(false)
    const mutedRef = useRef(true)

    const send = (type: string, value?: unknown) => {
        frameRef.current?.contentWindow?.postMessage({ 'x-tiktok-player': true, type, value }, TIKTOK_ORIGIN)
    }

    useEffect(() => {
        setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        const el = wrapRef.current
        if (!el) return
        const near = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { setMounted(true); near.disconnect() }
        }, { rootMargin: '300px' })
        const view = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 })
        near.observe(el)
        view.observe(el)
        return () => { near.disconnect(); view.disconnect() }
    }, [])

    useEffect(() => {
        const onMessage = (e: MessageEvent) => {
            if (e.origin !== TIKTOK_ORIGIN || e.source !== frameRef.current?.contentWindow) return
            let data: any = e.data
            if (typeof data === 'string') { try { data = JSON.parse(data) } catch { return } }
            if (!data?.['x-tiktok-player']) return
            if (data.type === 'onPlayerReady') setReady(true)
            if (data.type === 'onMute') { mutedRef.current = Boolean(data.value); setMuted(Boolean(data.value)) }
            if (data.type === 'onStateChange') {
                playingRef.current = data.value === 1
                if (data.value === 1) setStarted(true)
            }
        }
        window.addEventListener('message', onMessage)
        return () => window.removeEventListener('message', onMessage)
    }, [])

    // Plays muted while on screen (unless the visitor prefers reduced motion), pauses off screen
    const shouldPlay = visible && (!reducedMotion || userPlay)
    useEffect(() => {
        if (!ready) return
        if (!shouldPlay) {
            send('pause')
            return
        }
        // The player ignores commands until it has finished booting: retry until it plays
        let tries = 0
        const kick = () => {
            if (playingRef.current || tries++ > 12) return clearInterval(timer)
            if (mutedRef.current) send('mute')
            send('play')
        }
        const timer = setInterval(kick, 700)
        kick()
        return () => clearInterval(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, shouldPlay])

    const toggleSound = () => {
        const next = !muted
        mutedRef.current = next
        setMuted(next)
        send(next ? 'mute' : 'unMute')
        if (!next) { setUserPlay(true); send('play') }
    }

    return (
        <div ref={wrapRef} className="absolute inset-0 w-full h-full overflow-hidden bg-[#0c0c0c]">
            {mounted && (
                <iframe
                    ref={frameRef}
                    src={`${TIKTOK_ORIGIN}/player/v1/${id}?autoplay=1&loop=1&controls=0&music_info=0&description=0&rel=0`}
                    className="absolute left-1/2 top-1/2 w-[116%] h-[116%] -translate-x-1/2 -translate-y-1/2 border-0"
                    allow="autoplay; encrypted-media; fullscreen"
                    title={title}
                    // The ready message can arrive before this listener is attached; load is enough
                    onLoad={() => setTimeout(() => setReady(true), 300)}
                />
            )}

            {/* Cover or loading state until the first frame plays */}
            {!started && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {cover ? (
                        <img src={cover} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    ) : (
                        <div className="w-8 h-8 border border-white/10 border-t-white/50 rounded-full animate-spin" aria-hidden="true" />
                    )}
                </div>
            )}

            {reducedMotion && !userPlay && (
                <button
                    type="button"
                    onClick={() => { setUserPlay(true) }}
                    aria-label={`Reproducir video: ${title}`}
                    className="absolute inset-0 z-10 flex items-center justify-center bg-black/20"
                >
                    <span className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                        <Play className="w-6 h-6 fill-white text-white translate-x-0.5" />
                    </span>
                </button>
            )}

            {mounted && (!reducedMotion || userPlay) && (
                <button
                    type="button"
                    onClick={toggleSound}
                    aria-label={muted ? 'Activar sonido' : 'Silenciar'}
                    aria-pressed={!muted}
                    className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:bg-black/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                    {muted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
                </button>
            )}
        </div>
    )
}

export function VideoCard({ video }: VideoCardProps) {
    const { addToCart } = useCart()
    const [addedProductId, setAddedProductId] = useState<string | null>(null)
    const [showProducts, setShowProducts] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)

    const router = useRouter()

    const handleAddToCart = (product: Product, e: React.MouseEvent) => {
        e.stopPropagation()
        // Pieces with options (largo, talla…) are chosen on their page
        if (product.has_variants) {
            router.push(`/producto/${product.slug}`)
            return
        }
        addToCart(product)
        setAddedProductId(product.id)
        setTimeout(() => setAddedProductId(null), 2000)
    }

    const cover = coverOf(video)

    const renderVideoSource = () => {
        if (video.source === 'tiktok') {
            return <TikTokPlayer id={video.external_id} title={video.title} cover={cover} />
        }

        if (!isPlaying) {
            return (
                <button
                    type="button"
                    aria-label={`Reproducir ${video.title}`}
                    onClick={() => setIsPlaying(true)}
                    className="relative w-full h-full overflow-hidden bg-[#0c0c0c] flex items-center justify-center cursor-pointer group/play focus-visible:-outline-offset-4"
                >
                    {cover ? (
                        <img
                            src={cover}
                            alt={video.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-80 store-product-image"
                            loading="lazy"
                            onError={(e) => {
                                // Fallback to a valid placeholder image to prevent infinite error loops
                                e.currentTarget.src = "/placeholder.jpg"
                            }}
                        />
                    ) : (
                        <span className="w-full h-full bg-neutral-900" />
                    )}
                    {/* Play Button Overlay */}
                    <span className="absolute inset-0 flex items-center justify-center z-10 bg-black/20 group-hover/play:bg-black/10 transition-colors duration-300">
                        <span className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl group-hover/play:bg-white/20 group-hover/play:border-white/30 transition-colors duration-300">
                            <Play className="w-6 h-6 fill-white text-white translate-x-0.5" />
                        </span>
                    </span>
                </button>
            )
        }

        if (video.source === 'reels') {
            return (
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                    <iframe
                        src={`https://www.instagram.com/reel/${video.external_id}/embed/`}
                        className="absolute left-1/2 top-1/2 w-[116%] h-[116%] -translate-x-1/2 -translate-y-1/2 border-0"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        title={video.title}
                    />
                </div>
            )
        }
        if (video.source === 'shorts') {
            return (
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                    <iframe
                        src={`https://www.youtube.com/embed/${video.external_id}?autoplay=1&loop=1&playlist=${video.external_id}&controls=0&modestbranding=1&rel=0`}
                        className="absolute left-1/2 top-1/2 w-[116%] h-[116%] -translate-x-1/2 -translate-y-1/2 border-0"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        title={video.title}
                    />
                </div>
            )
        }
        if (video.source === 'custom') {
            return (
                <video
                    src={video.video_url}
                    poster={cover || undefined}
                    autoPlay
                    controls
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                />
            )
        }
        return null
    }

    return (
        <div
            className="relative w-full aspect-9/16 bg-[#0c0c0c] rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col group"
        >
            {/* Embed or Native Visor */}
            <div className="absolute inset-0 w-full h-full z-0">
                {renderVideoSource()}
            </div>

            {/* Dark gradient overlay for readability at the bottom */}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/80 via-black/40 to-transparent z-10 pointer-events-none" />

            {/* Video Meta Info (Title & Products Button) */}
            <div className="absolute bottom-0 inset-x-0 p-4 z-20 flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                    <h3 className="text-white text-sm font-semibold font-sans tracking-[0.025rem] line-clamp-2 drop-shadow-md">
                        {video.title}
                    </h3>
                </div>

                {/* Show Products Trigger Button */}
                {video.products && video.products.length > 0 && (
                    <button
                        onClick={() => setShowProducts(!showProducts)}
                        aria-expanded={showProducts}
                        aria-controls={`products-drawer-${video.id}`}
                        aria-label={showProducts ? "Ocultar joyas de este video" : "Ver joyas de este video"}
                        className="w-full h-10 px-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-between hover:bg-white/15 transition-all text-white text-xs"
                    >
                        <span className="flex items-center gap-2 font-medium">
                            <ShoppingBag className="w-3.5 h-3.5 text-amber-500" />
                            Ver joyas del video ({video.products.length})
                        </span>
                        <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${showProducts ? 'rotate-90' : ''}`} aria-hidden="true" />
                    </button>
                )}
            </div>

            {/* Linked Products Drawer/Overlay */}
            {video.products && video.products.length > 0 && (
                <div
                    id={`products-drawer-${video.id}`}
                    aria-hidden={!showProducts}
                    className={`absolute inset-x-0 bottom-0 bg-[#0d0d0d]/95 border-t border-white/10 p-4 z-30 flex flex-col gap-3 transition-transform duration-300 ease-out max-h-[70%] overflow-y-auto ${showProducts ? 'translate-y-0' : 'translate-y-full'
                        }`}
                >
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="text-white text-xs font-medium uppercase tracking-[0.05em] font-sans">
                            Joyas en exhibición
                        </span>
                        <button
                            onClick={() => setShowProducts(false)}
                            aria-label="Cerrar panel de joyas"
                            className="text-white/55 hover:text-white transition-colors"
                        >
                            <XIcon className="w-4 h-4" aria-hidden="true" />
                        </button>
                    </div>

                    <div className="flex flex-col gap-2.5">
                        {video.products.map((product) => (
                            <div
                                key={product.id}
                                className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl p-2 hover:border-white/10 transition-colors"
                            >
                                {/* Product Image */}
                                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white/5 shrink-0">
                                    <Image
                                        src={product.image_url || "/images/placeholder.jpg"}
                                        alt={product.name}
                                        fill
                                        sizes="48px"
                                        className="object-cover"
                                    />
                                </div>

                                {/* Product Info */}
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white text-xs font-medium truncate font-sans">
                                        {product.name}
                                    </h4>
                                    <p className="text-amber-500/90 text-xs font-semibold mt-0.5 font-sans">
                                        S/ {product.price.toFixed(2)}
                                    </p>
                                </div>

                                {/* Add to Cart Button */}
                                <button
                                    onClick={(e) => product.in_stock && handleAddToCart(product, e)}
                                    disabled={!product.in_stock}
                                    aria-label={
                                        addedProductId === product.id
                                            ? `Joya ${product.name} añadida`
                                            : !product.in_stock
                                                ? `Joya ${product.name} agotada`
                                                : product.has_variants
                                                    ? `Elegir opción de ${product.name}`
                                                    : `Llevar joya ${product.name} al carrito`
                                    }
                                    className={`h-8 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs font-medium shrink-0 ${!product.in_stock
                                            ? 'bg-white/5 text-white/55 border border-white/5 cursor-not-allowed'
                                            : addedProductId === product.id
                                                ? 'bg-success text-white border border-success'
                                                : 'bg-white text-black hover:bg-amber-500 hover:text-white'
                                        }`}
                                >
                                    {addedProductId === product.id ? (
                                        <Check className="w-3.5 h-3.5" />
                                    ) : !product.in_stock ? (
                                        "Agotado"
                                    ) : (
                                        <>
                                            <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                                            <span>Llevar</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function XIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </svg>
    )
}
