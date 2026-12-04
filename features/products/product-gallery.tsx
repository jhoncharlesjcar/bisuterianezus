"use client"
// features/products/product-gallery.tsx
// Product photos: hover zoom on desktop, swipe on touch, thumbnails, and a full-screen
// viewer (keyboard arrows, Escape, counter) so every detail of the piece can be seen.

import { useCallback, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { cn, optimizeCloudinaryUrl } from "@/lib/utils"

export interface GalleryImage {
    src: string
    alt: string
}

const SWIPE_PX = 40

function useSwipe(onPrev: () => void, onNext: () => void) {
    const start = useRef<number | null>(null)
    const swipedAt = useRef(0)
    const handlers = {
        onPointerDown: (e: React.PointerEvent) => {
            if (e.pointerType !== "mouse") start.current = e.clientX
        },
        onPointerUp: (e: React.PointerEvent) => {
            if (start.current == null) return
            const dx = e.clientX - start.current
            start.current = null
            if (Math.abs(dx) < SWIPE_PX) return
            swipedAt.current = Date.now()
            if (dx > 0) onPrev()
            else onNext()
        },
    }
    /** A swipe ends with a tap on the photo: that tap must not open the viewer */
    const justSwiped = () => Date.now() - swipedAt.current < 400
    return { handlers, justSwiped }
}

export function ProductGallery({
    images,
    badge,
    firstImagePosition,
}: {
    images: GalleryImage[]
    badge?: React.ReactNode
    firstImagePosition?: string
}) {
    const [active, setActive] = useState(0)
    const [open, setOpen] = useState(false)
    const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
    const count = images.length

    const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count])
    const next = useCallback(() => setActive((i) => (i + 1) % count), [count])
    const swipe = useSwipe(prev, next)

    // Hover zoom only with a real mouse: on touch the photo is swiped instead
    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") return
        const r = e.currentTarget.getBoundingClientRect()
        setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
    }

    const current = images[active] ?? images[0]

    return (
        <div className="space-y-4">
            <div
                className="group relative aspect-square overflow-hidden bg-white flex items-center justify-center touch-pan-y"
                onPointerMove={onMove}
                onPointerLeave={() => setZoom(null)}
                {...swipe.handlers}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={active}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="absolute inset-0"
                    >
                        <Image
                            src={optimizeCloudinaryUrl(current.src, "2:3")}
                            alt={current.alt}
                            fill
                            priority={active === 0}
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover transition-transform duration-200 ease-out motion-reduce:transition-none"
                            style={{
                                objectPosition: active === 0 && firstImagePosition ? firstImagePosition : undefined,
                                transform: zoom ? "scale(2)" : undefined,
                                transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : undefined,
                            }}
                        />
                    </motion.div>
                </AnimatePresence>

                {badge}

                <button
                    type="button"
                    onClick={() => { if (!swipe.justSwiped()) setOpen(true) }}
                    aria-label="Ver fotos en pantalla completa"
                    className="absolute inset-0 z-[5] cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black"
                />
                <span className="pointer-events-none absolute bottom-4 right-4 z-10 flex items-center gap-1.5 bg-white/85 backdrop-blur px-2.5 py-1.5 text-[10px] tracking-wide text-black/80 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <Expand className="w-3 h-3" aria-hidden="true" /> Ampliar
                </span>

                {count > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={prev}
                            aria-label="Foto anterior"
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 flex items-center justify-center bg-white/85 text-black lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={next}
                            aria-label="Foto siguiente"
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 flex items-center justify-center bg-white/85 text-black lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                        <span className="absolute bottom-4 left-4 z-10 bg-white/85 px-2 py-1 text-[10px] tabular-nums text-black/80" aria-live="polite">
                            {active + 1} / {count}
                        </span>
                    </>
                )}
            </div>

            {count > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                    {images.map((img, i) => (
                        <button
                            key={`${img.src}-${i}`}
                            type="button"
                            onClick={() => setActive(i)}
                            aria-label={`Ver foto ${i + 1} de ${count}`}
                            aria-pressed={active === i}
                            className={cn(
                                "relative w-20 h-24 shrink-0 overflow-hidden bg-white border-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black",
                                active === i ? "border-black" : "border-transparent hover:border-black/25"
                            )}
                        >
                            <Image src={optimizeCloudinaryUrl(img.src, "2:3")} alt="" fill className="object-cover" sizes="80px" />
                        </button>
                    ))}
                </div>
            )}

            <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-white" />
                    <DialogPrimitive.Content
                        className="fixed inset-0 z-[101] flex flex-col outline-none"
                        onKeyDown={(e) => {
                            if (e.key === "ArrowLeft") { e.preventDefault(); prev() }
                            if (e.key === "ArrowRight") { e.preventDefault(); next() }
                        }}
                    >
                        <DialogPrimitive.Title className="sr-only">Fotos del producto</DialogPrimitive.Title>
                        <DialogPrimitive.Description className="sr-only">
                            Usa las flechas del teclado para cambiar de foto y Escape para cerrar.
                        </DialogPrimitive.Description>
                        <div className="flex items-center justify-between px-4 h-14 shrink-0">
                            <span className="text-xs tabular-nums text-black/70" aria-live="polite">{active + 1} / {count}</span>
                            <DialogPrimitive.Close
                                aria-label="Cerrar"
                                className="w-10 h-10 flex items-center justify-center text-black hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                            >
                                <X className="w-5 h-5" />
                            </DialogPrimitive.Close>
                        </div>
                        <div className="relative flex-1 min-h-0 touch-pan-y" {...swipe.handlers}>
                            <Image
                                key={active}
                                src={current.src}
                                alt={current.alt}
                                fill
                                sizes="100vw"
                                className="object-contain"
                            />
                            {count > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={prev}
                                        aria-label="Foto anterior"
                                        className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/90 text-black hover:bg-black hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={next}
                                        aria-label="Foto siguiente"
                                        className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/90 text-black hover:bg-black hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </>
                            )}
                        </div>
                        {count > 1 && (
                            <div className="flex justify-center gap-2 p-3 overflow-x-auto shrink-0">
                                {images.map((img, i) => (
                                    <button
                                        key={`full-${img.src}-${i}`}
                                        type="button"
                                        onClick={() => setActive(i)}
                                        aria-label={`Ver foto ${i + 1} de ${count}`}
                                        aria-pressed={active === i}
                                        className={cn(
                                            "relative w-12 h-14 shrink-0 overflow-hidden border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black",
                                            active === i ? "border-black" : "border-transparent opacity-60 hover:opacity-100"
                                        )}
                                    >
                                        <Image src={optimizeCloudinaryUrl(img.src, "2:3")} alt="" fill className="object-cover" sizes="48px" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </div>
    )
}
