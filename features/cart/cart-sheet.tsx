"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Minus, Plus, Truck, ShieldCheck, Lock } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { formatPrice, cn } from "@/lib/utils"
import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import { useShippingRules } from "@/hooks/use-site-config"
import { formatThreshold } from "@/lib/store-settings"
import { maxQuantityFor } from "@/lib/cart-utils"

import { cartLineKey, cartLinePrice, cartLineStock } from "@/lib/variants"
import { useRouter } from "next/navigation"

interface CartSheetProps {
    scrolled?: boolean
}

export function CartSheet({ scrolled = true }: CartSheetProps) {
    const { dismissLastAdded, items, removeFromCart, updateQuantity, clearCart, restoreItems, itemCount, total } = useCart()
    const [isOpen, setIsOpen] = useState(false)
    const router = useRouter()
    const { freeShippingThreshold } = useShippingRules()
    const freeShippingProgress = freeShippingThreshold > 0 ? Math.min((total / freeShippingThreshold) * 100, 100) : 100

    // The undo action belongs inside the modal's keyboard and pointer boundary.
    const [undo, setUndo] = useState<{ previous: typeof items; message: string } | null>(null)
    useEffect(() => {
        if (!undo) return
        const timer = setTimeout(() => setUndo(null), 8000)
        return () => clearTimeout(timer)
    }, [undo])

    const removeWithUndo = (lineKey: string, name: string) => {
        setUndo({ previous: items, message: `Quitaste ${name}` })
        removeFromCart(lineKey)
    }
    const clearWithUndo = () => {
        setUndo({ previous: items, message: "Vaciaste tu bolsa" })
        clearCart()
    }
    const undoRemoval = () => {
        if (!undo) return
        const current = new Map(items.map(item => [cartLineKey(item), item]))
        restoreItems(undo.previous.map(item => current.get(cartLineKey(item)) ?? item))
        setUndo(null)
    }

    const handleWhatsAppCheckout = () => {
        if (items.length === 0) return
        setIsOpen(false)
        router.push("/checkout?method=whatsapp")
    }

    return (
        <Sheet open={isOpen} onOpenChange={(open) => {
            if (open) {
                dismissLastAdded()
                setUndo(null)
            }
            setIsOpen(open)
        }}>
            <SheetTrigger asChild>
                <Button suppressHydrationWarning variant="ghost" aria-label={itemCount > 0 ? `Bolsa de compras (${itemCount})` : "Bolsa de compras"} className={cn("relative rounded-none transition-colors h-11 w-11 flex items-center justify-center p-0", scrolled ? "text-black hover:bg-black/5" : "text-white hover:bg-white/10")}>
                    <ShoppingBag className="size-[22px] lg:size-7" strokeWidth={1.25} />
                    {itemCount > 0 && (
                        <span className={cn("absolute bottom-1 right-0 min-w-[18px] h-[18px] px-1 text-[10px] font-normal leading-none rounded-full flex items-center justify-center", scrolled ? "bg-black text-white" : "bg-white text-black")}>
                            {itemCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent
                closeLabel="Cerrar bolsa"
                side="right"
                className="flex h-dvh w-full flex-col gap-0 border-0 bg-[#f2efe9] p-0 text-black tracking-[0.025rem] sm:max-w-[603px] [&>button]:top-3 [&>button]:right-2 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:opacity-100 [&>button>svg]:size-6 [&>button>svg]:stroke-1 sm:[&>button]:top-5 sm:[&>button]:right-[34px]"
            >
                <SheetHeader className="shrink-0 items-center px-14 py-[19px] sm:py-[26px]">
                    <SheetTitle className="font-serif text-[27px] sm:text-[30px] leading-[1.2] tracking-normal font-medium text-black">
                        Tu bolsa
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                        Visualiza y gestiona las joyas agregadas a tu bolsa.
                    </SheetDescription>
                </SheetHeader>

                {undo && (
                    <div className="mx-[13px] mb-3 flex shrink-0 items-center justify-between gap-3 bg-white px-4 py-1 text-[13px] sm:mx-[34px]">
                        <span role="status" className="line-clamp-2 wrap-anywhere">{undo.message}</span>
                        <button type="button" className="min-h-11 shrink-0 font-semibold underline underline-offset-4" onClick={undoRemoval}>
                            Deshacer
                        </button>
                    </div>
                )}
                {items.length === 0 ? (
                    <div className="overflow-y-auto px-4 pb-8 sm:px-[34px]">
                        <div className="bg-white px-4 pt-6 pb-10 text-center sm:px-8 sm:pt-8">
                            <h3 className="font-sans text-base font-semibold tracking-[0.025rem]">Tu bolsa está vacía</h3>
                            <p className="mt-3 text-sm text-black/75">Descubre nuestras piezas de bisutería artesanal</p>
                            <Link href="/tienda" onClick={() => setIsOpen(false)}
                                className="mt-9 inline-flex min-h-12 w-full items-center justify-center border border-black bg-white text-sm font-semibold transition-colors hover:bg-black hover:text-white">
                                Seguir comprando
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="min-h-0 overflow-y-auto overscroll-contain px-[13px] pb-[max(20px,env(safe-area-inset-bottom))] sm:px-[34px]">
                        <div className="grid grid-cols-1 gap-4">
                            <div className="min-w-0 bg-white px-[13px] sm:px-[21px]">
                                <div className="flex justify-between items-center gap-2 py-2 border-b border-black/10 text-[13px]">
                                    <span>{itemCount} {itemCount === 1 ? "pieza" : "piezas"}</span>
                                    <button type="button" onClick={clearWithUndo} className="min-h-11 text-black/75 underline underline-offset-4 hover:text-black">
                                        Vaciar bolsa
                                    </button>
                                </div>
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
                                            className="flex gap-3 py-[21px] sm:gap-5 border-b last:border-b-0 border-black/10"
                                        >
                                            <Link href={href} onClick={() => setIsOpen(false)} tabIndex={-1} aria-hidden="true" className="relative w-[34%] max-w-[164px] aspect-square self-start bg-[#FAFAFA] overflow-hidden shrink-0 group">
                                                <Image
                                                    src={item.product.image_url || "/placeholder.svg"}
                                                    alt=""
                                                    fill
                                                    className="object-cover store-product-image"
                                                    sizes="(min-width:600px) 164px, 30vw"
                                                />
                                            </Link>
                                            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3 wrap-anywhere">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-sans text-sm sm:text-base leading-snug font-normal tracking-[0.025rem] text-black mb-1">
                                                            <Link href={href} onClick={() => setIsOpen(false)} className="hover:underline underline-offset-4">
                                                                {item.product.name}
                                                            </Link>
                                                        </h4>
                                                        {item.variant && (
                                                            <p className="text-xs text-black/70 mb-1">
                                                                {item.product.variant_label || "Opción"}: {item.variant.name}
                                                            </p>
                                                        )}
                                                        <p className="mt-2 text-sm tabular-nums">
                                                            {item.quantity > 1 && <span>{item.quantity} × </span>}{formatPrice(cartLinePrice(item))}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap gap-x-3 gap-y-1 sm:gap-x-5 items-center">
                                                    <div className="flex items-center rounded-2xl border border-black/15 overflow-hidden" role="group" aria-label={`Cantidad de ${fullName}`}>
                                                        <button
                                                            type="button"
                                                            className="size-11 flex items-center focus-visible:ring-2 focus-visible:ring-inset justify-center text-black hover:bg-black/5 transition-colors disabled:opacity-30"
                                                            onClick={() => item.quantity > 1 ? updateQuantity(key, item.quantity - 1) : removeWithUndo(key, fullName)}
                                                            aria-label={item.quantity > 1 ? "Quitar una unidad" : `Quitar ${fullName} de la bolsa`}
                                                        >
                                                            <Minus className="h-3 w-3" strokeWidth={1} aria-hidden="true" />
                                                        </button>
                                                        <span className="text-sm font-normal w-5 text-center text-black tabular-nums" aria-live="polite">{item.quantity}</span>
                                                        <button
                                                            type="button"
                                                            className="size-11 flex items-center focus-visible:ring-2 focus-visible:ring-inset justify-center text-black hover:bg-black/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                                            onClick={() => updateQuantity(key, item.quantity + 1)}
                                                            disabled={atMax}
                                                            aria-label="Añadir una unidad"
                                                        >
                                                            <Plus className="h-3 w-3" strokeWidth={1} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeWithUndo(key, fullName)}
                                                        aria-label={`Borrar ${fullName} de la bolsa`}
                                                        className="min-h-11 text-[13px] underline underline-offset-4 hover:text-black/65 transition-colors"
                                                    >
                                                        Borrar
                                                    </button>
                                                    {item.quantity > 1 && (
                                                        <span className="lg:ml-auto text-sm tabular-nums">{formatPrice(cartLinePrice(item) * item.quantity)}</span>
                                                    )}
                                                    {atMax && max > 0 && (
                                                        <span className="text-xs text-black/75">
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

                            <div className="min-w-0 bg-white px-[13px] py-[21px] sm:px-[21px] space-y-4">
                                <h3 className="font-serif font-medium text-[21px] leading-tight tracking-normal">Resumen del pedido</h3>
                                <div className="flex justify-between items-end gap-3 border-b border-black/10 pb-4">
                                    <span className="text-sm font-medium">Subtotal</span>
                                    <span className="text-base font-semibold tabular-nums">{formatPrice(total)}</span>
                                </div>

                                {total < freeShippingThreshold ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between gap-2 items-center text-[13px]">
                                            <span className="text-black/60 font-medium">Envío gratis desde {formatThreshold(freeShippingThreshold)}</span>
                                            <span className="font-medium text-black">{Math.round(freeShippingProgress)}%</span>
                                        </div>
                                        <div className="w-full h-[3px] bg-black/10 overflow-hidden">
                                            <motion.div
                                                className="h-full bg-black"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${freeShippingProgress}%` }}
                                                transition={{ duration: 0.8, ease: "easeOut" }}
                                            />
                                        </div>
                                        <p className="text-[13px] text-black/75 leading-snug">
                                            ¡Agrega {formatPrice(freeShippingThreshold - total)} más para <span className="font-medium text-black">envío gratis</span>!
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center gap-2 py-1">
                                        <Truck className="w-4 h-4 text-black/60" strokeWidth={1} />
                                        <span className="text-sm font-medium text-black">Envío gratis aplicado</span>
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <Button
                                        asChild
                                        className="w-full bg-black text-white border border-black hover:bg-white hover:text-black transition-colors duration-300 rounded-none h-12 group"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <Link href="/checkout" className="flex items-center justify-center">
                                            <span className="text-sm tracking-[0.025rem] font-semibold">Iniciar compra</span>
                                        </Link>
                                    </Button>

                                    <Button
                                        variant="outline"
                                        onClick={handleWhatsAppCheckout}
                                        className="w-full bg-white border-black text-black hover:border-black hover:bg-black hover:text-white transition-colors duration-300 rounded-none h-12 flex items-center justify-center gap-3 group"
                                    >
                                        <SiWhatsapp className="size-4" />
                                        <span className="text-sm tracking-[0.025rem] font-semibold">Pedir por WhatsApp</span>
                                    </Button>
                                </div>
                                <div className="flex items-center justify-center flex-wrap gap-2 text-xs text-center text-black/70">
                                    <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Pago seguro</span>
                                    <span className="w-1 h-1 rounded-full bg-black/20" />
                                    <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> SSL encriptado</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    )
}

