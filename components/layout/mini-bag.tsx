"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Check, X } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useShippingRules } from "@/hooks/use-site-config"
import { formatPrice } from "@/lib/utils"
import { variantPrice } from "@/lib/variants"
import { formatThreshold } from "@/lib/store-settings"

const AUTO_CLOSE_MS = 6000

/**
 * Confirmation shown right after adding a piece: what was added, the bag subtotal,
 * how far the customer is from free shipping, and a direct path to checkout.
 * Mounted once in the root layout, so every add-to-cart button gets the same feedback.
 */
export function MiniBag() {
    const pathname = usePathname()
    const { lastAdded, dismissLastAdded, itemCount, total } = useCart()
    const { freeShippingThreshold } = useShippingRules()
    const panelRef = useRef<HTMLDivElement>(null)
    const hovering = useRef(false)

    const hidden = !pathname || pathname.startsWith("/admin") || pathname.startsWith("/checkout")

    useEffect(() => {
        if (!lastAdded) return
        const timer = setTimeout(() => {
            if (!hovering.current) dismissLastAdded()
        }, AUTO_CLOSE_MS)
        return () => clearTimeout(timer)
    }, [lastAdded, dismissLastAdded])

    useEffect(() => {
        if (!lastAdded) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") dismissLastAdded()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [lastAdded, dismissLastAdded])

    // A new page means the customer moved on
    useEffect(() => {
        dismissLastAdded()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname])

    if (hidden) return null

    const remaining = freeShippingThreshold - total

    return (
        <AnimatePresence>
            {lastAdded && (
                <motion.div
                    key={lastAdded.at}
                    ref={panelRef}
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                    onMouseEnter={() => { hovering.current = true }}
                    onMouseLeave={() => { hovering.current = false }}
                    className="fixed z-60 top-4 right-4 left-4 sm:left-auto sm:w-96 bg-white border border-black/10 shadow-2xl"
                >
                    <div className="flex items-center justify-between px-5 py-3 border-b border-black/5">
                        <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-black">
                            <Check className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                            Añadido a tu bolsa
                        </p>
                        <button
                            type="button"
                            onClick={dismissLastAdded}
                            aria-label="Cerrar aviso"
                            className="p-1 text-black/60 hover:text-black transition-colors"
                        >
                            <X className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                    </div>

                    <div className="flex gap-4 p-5">
                        <div className="relative w-16 h-20 shrink-0 bg-[#FAFAFA] border border-black/5 overflow-hidden">
                            <Image
                                src={lastAdded.product.image_url || "/placeholder.svg"}
                                alt={lastAdded.product.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                            />
                        </div>
                        <div className="flex-1 min-w-0 text-xs">
                            <p className="font-serif text-sm leading-tight text-black truncate">{lastAdded.product.name}</p>
                            {lastAdded.variant && (
                                <p className="text-black/70 mt-0.5">{lastAdded.product.variant_label || "Opción"}: {lastAdded.variant.name}</p>
                            )}
                            <p className="text-black/60 font-light mt-1">
                                {lastAdded.quantity > 1 ? `${lastAdded.quantity} × ` : ""}{formatPrice(variantPrice(lastAdded.product, lastAdded.variant))}
                            </p>
                            <p className="text-black/60 font-light mt-2">
                                Bolsa: {itemCount} {itemCount === 1 ? "pieza" : "piezas"} · <span className="text-black font-medium">{formatPrice(total)}</span>
                            </p>
                        </div>
                    </div>

                    <p className="px-5 pb-4 text-[11px] text-black/60 font-light">
                        {remaining > 0
                            ? <>Te faltan <span className="text-black font-medium">{formatPrice(remaining)}</span> para el envío gratis (desde {formatThreshold(freeShippingThreshold)}).</>
                            : "Tu pedido tiene envío gratis."}
                    </p>

                    <div className="grid grid-cols-2 gap-px bg-black/5 border-t border-black/5">
                        <button
                            type="button"
                            onClick={dismissLastAdded}
                            className="bg-white h-12 text-[10px] uppercase tracking-widest font-medium text-black/70 hover:text-black transition-colors"
                        >
                            Seguir comprando
                        </button>
                        <Link
                            href="/checkout"
                            onClick={dismissLastAdded}
                            className="bg-black text-white h-12 inline-flex items-center justify-center text-[10px] uppercase tracking-widest font-medium hover:bg-black/85 transition-colors"
                        >
                            Finalizar compra
                        </Link>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
