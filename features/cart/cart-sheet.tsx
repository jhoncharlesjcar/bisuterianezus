"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Minus, Plus, Trash2, X, ChevronRight, Truck, ShieldCheck, Lock } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { formatPrice, cn } from "@/lib/utils"
import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import { getBusinessWhatsAppLink } from "@/lib/whatsapp"
import { useShippingRules } from "@/hooks/use-site-config"
import { formatThreshold } from "@/lib/store-settings"
import { maxQuantityFor } from "@/lib/cart-utils"
import { toast } from "sonner"

import { cartLineKey, cartLinePrice, cartLineStock } from "@/lib/variants"
import { useRouter } from "next/navigation"

interface CartSheetProps {
    scrolled?: boolean
}

export function CartSheet({ scrolled = true }: CartSheetProps) {
    const { items, removeFromCart, updateQuantity, clearCart, restoreItems, itemCount, total } = useCart()
    const [isOpen, setIsOpen] = useState(false)
    const router = useRouter()
    const { freeShippingThreshold } = useShippingRules()
    const freeShippingProgress = freeShippingThreshold > 0 ? Math.min((total / freeShippingThreshold) * 100, 100) : 100

    // Removing is instant and can be undone from the notice for a few seconds
    const removeWithUndo = (lineKey: string, name: string) => {
        const previous = items
        removeFromCart(lineKey)
        toast(`Quitaste ${name}`, { action: { label: "Deshacer", onClick: () => restoreItems(previous) }, duration: 6000 })
    }
    const clearWithUndo = () => {
        const previous = items
        clearCart()
        toast("Vaciaste tu bolsa", { action: { label: "Deshacer", onClick: () => restoreItems(previous) }, duration: 8000 })
    }

    const handleWhatsAppCheckout = () => {
        if (items.length === 0) return
        setIsOpen(false)
        router.push("/checkout?method=whatsapp")
    }

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button suppressHydrationWarning variant="ghost" aria-label={itemCount > 0 ? `Bolsa de compras (${itemCount})` : "Bolsa de compras"} className={cn("relative rounded-none transition-colors h-11 w-11 flex items-center justify-center p-0", scrolled ? "text-black hover:bg-black/5" : "text-white hover:bg-white/10")}>
                    <ShoppingBag className="h-5 w-5" strokeWidth={1} />
                    {itemCount > 0 && (
                        <span className={cn("absolute -top-1 -right-1 text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center", scrolled ? "bg-black text-white" : "bg-white text-black")}>
                            {itemCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md flex flex-col p-0 border-l border-black/10 bg-white text-black">
                <SheetHeader className="p-6 border-b border-black/5">
                    <SheetTitle className="flex items-center justify-between font-serif text-2xl font-light text-black">
                        <span>Tu Bolsa</span>
                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={clearWithUndo}
                                className="text-xs font-medium tracking-widest uppercase text-black/60 hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1 rounded-sm"
                            >
                                Vaciar bolsa
                            </button>
                        )}
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                        Visualiza y gestiona las joyas agregadas a tu bolsa.
                    </SheetDescription>
                </SheetHeader>

                {items.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6">
                        <ShoppingBag className="h-10 w-10 text-black/20" strokeWidth={1} />
                        <div className="space-y-1">
                            <h3 className="font-serif text-xl font-light text-black">Tu bolsa está vacía</h3>
                            <p className="text-xs text-black/60 uppercase tracking-widest">Descubre nuestras piezas de bisutería artesanal</p>
                        </div>
                        <Button
                            onClick={() => setIsOpen(false)}
                            asChild
                            className="bg-black text-white hover:bg-black/90 rounded-none h-12 px-8 uppercase tracking-widest text-[10px] font-medium transition-all"
                        >
                            <Link href="/tienda">Ver Tienda</Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
                            <div className="space-y-6">
                                <AnimatePresence initial={false}>
                                    {items.map((item) => {
                                        const key = cartLineKey(item)
                                        const max = maxQuantityFor(cartLineStock(item))
                                        const atMax = item.quantity >= max
                                        const href = `/producto/${item.product.slug}`
                                        const fullName = item.variant ? `${item.product.name} (${item.variant.name})` : item.product.name
                                        return (
                                        <motion.div
                                            key={key}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="flex gap-6 pb-6 border-b border-black/5"
                                        >
                                            <Link href={href} onClick={() => setIsOpen(false)} tabIndex={-1} aria-hidden="true" className="relative w-24 h-32 bg-[#FAFAFA] overflow-hidden shrink-0 group">
                                                <Image
                                                    src={item.product.image_url || "/placeholder.svg"}
                                                    alt=""
                                                    fill
                                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                                    sizes="96px"
                                                />
                                            </Link>
                                            <div className="flex-1 flex flex-col justify-between py-1">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-serif text-lg leading-tight text-black mb-1 pr-4">
                                                            <Link href={href} onClick={() => setIsOpen(false)} className="hover:underline underline-offset-4">
                                                                {item.product.name}
                                                            </Link>
                                                        </h4>
                                                        {item.variant && (
                                                            <p className="text-xs text-black/70 mb-1">
                                                                {item.product.variant_label || "Opción"}: {item.variant.name}
                                                            </p>
                                                        )}
                                                        <p className="text-sm font-medium text-black/80">{formatPrice(cartLinePrice(item))}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeWithUndo(key, fullName)}
                                                        aria-label={`Quitar ${fullName} de la bolsa`}
                                                        className="text-black/60 hover:text-black transition-colors p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1 rounded-sm"
                                                    >
                                                        <X className="h-4 w-4" strokeWidth={1} aria-hidden="true" />
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-4 mt-4">
                                                    <div className="flex items-center border border-black/10" role="group" aria-label={`Cantidad de ${fullName}`}>
                                                        <button
                                                            type="button"
                                                            className="w-9 h-9 flex items-center justify-center text-black hover:bg-black/5 transition-colors disabled:opacity-30"
                                                            onClick={() => item.quantity > 1 ? updateQuantity(key, item.quantity - 1) : removeWithUndo(key, fullName)}
                                                            aria-label={item.quantity > 1 ? "Quitar una unidad" : `Quitar ${fullName} de la bolsa`}
                                                        >
                                                            <Minus className="h-3 w-3" strokeWidth={1} aria-hidden="true" />
                                                        </button>
                                                        <span className="text-xs font-medium w-8 text-center text-black tabular-nums" aria-live="polite">{item.quantity}</span>
                                                        <button
                                                            type="button"
                                                            className="w-9 h-9 flex items-center justify-center text-black hover:bg-black/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                                            onClick={() => updateQuantity(key, item.quantity + 1)}
                                                            disabled={atMax}
                                                            aria-label="Añadir una unidad"
                                                        >
                                                            <Plus className="h-3 w-3" strokeWidth={1} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                    {atMax && max > 0 && (
                                                        <span className="text-[11px] text-black/60">
                                                            {max === 1 ? "Pieza única" : `Máximo ${max} disponibles`}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                        )
                                    })}
                                </AnimatePresence>
                            </div>
                        </div>

                        <div className="p-6 bg-[#FAFAFA] border-t border-black/5 space-y-6">
                            <div className="flex justify-between items-end">
                                <span className="text-sm font-medium tracking-widest text-black/80 uppercase">Subtotal</span>
                                <span className="text-2xl font-serif text-black">{formatPrice(total)}</span>
                            </div>

                            {total < freeShippingThreshold ? (
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] uppercase tracking-widest">
                                        <span className="text-black/60 font-medium">Envío gratis desde {formatThreshold(freeShippingThreshold)}</span>
                                        <span className="font-medium text-black">{Math.round(freeShippingProgress)}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-black/5 overflow-hidden">
                                        <motion.div
                                            className="h-full bg-black"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${freeShippingProgress}%` }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                        />
                                    </div>
                                    <p className="text-xs text-black/70 text-center font-light">
                                        ¡Agrega {formatPrice(freeShippingThreshold - total)} más para <span className="font-medium text-black">envío gratis</span>!
                                    </p>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2 py-1">
                                    <Truck className="w-4 h-4 text-black/60" strokeWidth={1} />
                                    <span className="text-xs font-medium text-black uppercase tracking-widest">Envío gratis aplicado</span>
                                </div>
                            )}

                            <div className="space-y-3">
                                <Button
                                    asChild
                                    className="w-full bg-black text-white border border-black hover:bg-white hover:text-black transition-all duration-300 rounded-none h-14 group"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <Link href="/checkout" className="flex items-center justify-center">
                                        <span className="uppercase tracking-widest text-xs font-medium">Iniciar Compra</span>
                                        <ChevronRight className="ml-3 h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
                                    </Link>
                                </Button>

                                <Button
                                    variant="outline"
                                    onClick={handleWhatsAppCheckout}
                                    className="w-full border-black/10 text-black hover:border-black/35 hover:bg-black/5 transition-all duration-300 rounded-none h-14 flex items-center justify-center gap-3 group"
                                >
                                    <SiWhatsapp className="w-4 h-4 text-black/60 group-hover:text-black transition-colors" />
                                    <span className="uppercase tracking-widest text-xs font-medium">Pedir por WhatsApp</span>
                                </Button>
                            </div>
                            <div className="flex items-center justify-center gap-4 text-[10px] text-center text-black/60 uppercase tracking-widest mt-2">
                                <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Pago Seguro</span>
                                <span className="w-1 h-1 rounded-full bg-black/20" />
                                <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> SSL Encriptado</span>
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    )
}

