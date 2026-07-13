'use client'

import { useState, useEffect, useRef } from 'react'
import { ShoppingBag, ChevronRight, Check, Play } from 'lucide-react'
import Image from 'next/image'
import { useCart } from '@/lib/cart-context'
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

export function VideoCard({ video }: VideoCardProps) {
    const { addToCart } = useCart()
    const [addedProductId, setAddedProductId] = useState<string | null>(null)
    const [showProducts, setShowProducts] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)

    const handleAddToCart = (product: Product, e: React.MouseEvent) => {
        e.stopPropagation()
        addToCart(product)
        setAddedProductId(product.id)
        setTimeout(() => setAddedProductId(null), 2000)
    }

    const renderVideoSource = () => {
        if (!isPlaying) {
            return (
                <div
                    onClick={() => setIsPlaying(true)}
                    className="relative w-full h-full bg-[#0c0c0c] flex items-center justify-center cursor-pointer group/play"
                >
                    {video.thumbnail_url ? (
                        <img
                            src={video.thumbnail_url}
                            alt={video.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover/play:scale-105 transition-transform duration-700"
                            loading="lazy"
                            onError={(e) => {
                                // Fallback to lookbook placeholder if the image fails to load
                                e.currentTarget.src = "/images/lookbook/portada.webp"
                            }}
                        />
                    ) : (
                        <div className="w-full h-full bg-neutral-900" />
                    )}
                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/20 group-hover/play:bg-black/10 transition-colors duration-300">
                        <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl hover:scale-110 hover:bg-white/20 hover:border-white/30 transition-all duration-300">
                            <Play className="w-6 h-6 fill-white text-white translate-x-0.5" />
                        </div>
                    </div>
                </div>
            )
        }

        if (video.source === 'tiktok') {
            return (
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                    <iframe
                        src={`https://www.tiktok.com/player/v1/${video.external_id}?autoplay=1&loop=1&controls=0&music_info=0&description=0`}
                        className="absolute w-[116%] h-[116%] -top[8%] -left[8%] border-0"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        title={video.title}
                    />
                </div>
            )
        }
        if (video.source === 'reels') {
            return (
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                    <iframe
                        src={`https://www.instagram.com/reel/${video.external_id}/embed/`}
                        className="absolute w-[116%] h-[116%] -top[8%] -left[8%] border-0"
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
                        className="absolute w-[116%] h-[116%] -top[8%] -left[8%] border-0"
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
                    poster={video.thumbnail_url}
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
                    <h3 className="text-white text-sm font-medium font-serif line-clamp-2 drop-shadow-md">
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
                        <span className="text-white text-xs font-semibold uppercase tracking-wider font-serif">
                            Joyas en exhibición
                        </span>
                        <button
                            onClick={() => setShowProducts(false)}
                            aria-label="Cerrar panel de joyas"
                            className="text-white/40 hover:text-white transition-colors"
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
                                                : `Llevar joya ${product.name} al carrito`
                                    }
                                    className={`h-8 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs font-medium shrink-0 ${!product.in_stock
                                            ? 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
                                            : addedProductId === product.id
                                                ? 'bg-green-600 text-white border border-green-600'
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
