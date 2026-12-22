"use client"

import { useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { CircleCheck, X } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useShippingRules } from "@/hooks/use-site-config"
import { formatPrice } from "@/lib/utils"
import { variantPrice } from "@/lib/variants"
import { formatThreshold } from "@/lib/store-settings"

const action = "inline-flex min-h-12 w-full items-center justify-center border border-black px-3 py-3 text-center text-sm font-semibold leading-[1.2] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:leading-[1.4]"

export function MiniBag() {
    const pathname = usePathname()
    const { lastAdded, dismissLastAdded, itemCount, total } = useCart()
    const { freeShippingThreshold } = useShippingRules()

    // Leave the confirmation available until the customer dismisses it or navigates.
    useEffect(() => {
        dismissLastAdded()
    }, [pathname, dismissLastAdded])

    if (!lastAdded || !pathname || pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null

    const { product, variant, quantity } = lastAdded
    const caption = product.short_description?.trim() || product.description?.trim()
    const remaining = freeShippingThreshold - total
    const title = quantity === 1 ? "1 pieza añadida a tu bolsa" : `${quantity} piezas añadidas a tu bolsa`

    return (
        <Dialog.Root open onOpenChange={open => { if (!open) dismissLastAdded() }}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/40 store-overlay" />
                <Dialog.Content
                    key={lastAdded.at}
                    onOpenAutoFocus={event => {
                        event.preventDefault()
                        if (event.target instanceof HTMLElement) event.target.focus({ preventScroll: true })
                    }}
                    className="fixed inset-x-0 top-[max(21px,env(safe-area-inset-top))] bottom-0 z-[81] overflow-y-auto overscroll-contain bg-white px-[13px] pb-[max(34px,env(safe-area-inset-bottom))] font-sans tracking-[0.025rem] text-black outline-none store-confirmation sm:inset-y-0 sm:left-auto sm:w-[603px] sm:px-[55px] sm:[scrollbar-gutter:stable]"
                >
                    <div className="relative border-b border-black/10 pt-[13px] pr-8 pb-[21px] sm:pt-[55px]">
                        <Dialog.Title className="flex items-center gap-2 font-sans text-[13px] leading-[1.2] font-semibold tracking-[0.025rem] sm:text-sm sm:leading-[1.4]">
                            <CircleCheck className="size-[22px] shrink-0 text-green-800" strokeWidth={1.2} aria-hidden />
                            {title}
                        </Dialog.Title>
                        <Dialog.Close aria-label="Cerrar aviso" className="absolute -top-0.5 -right-[13px] grid size-11 place-items-center transition-colors hover:text-black/60 sm:top-10 sm:-right-[15px]">
                            <X size={20} strokeWidth={1.1} aria-hidden />
                        </Dialog.Close>
                    </div>

                    <Link href={`/producto/${product.slug}`} onClick={dismissLastAdded}
                        className="group my-[21px] grid min-h-[167px] grid-cols-[minmax(0,34%)_minmax(0,1fr)] items-center gap-3 py-3 tracking-[0.015625rem] wrap-anywhere sm:min-h-[212px] sm:grid-cols-[168px_minmax(0,1fr)] sm:gap-[15px]">
                        <div className="relative mx-auto aspect-square w-full max-w-[100px] overflow-hidden bg-(--surface-warm) sm:max-w-[147px]">
                            <Image
                                src={product.image_url || "/placeholder.svg"}
                                alt=""
                                fill
                                sizes="(min-width:640px) 147px, 100px"
                                className="object-cover store-product-image"
                                style={product.image_position ? { objectPosition: product.image_position } : undefined}
                            />
                        </div>
                        <div>
                            <Dialog.Description className="text-xs leading-[1.2] underline-offset-4 group-hover:underline sm:text-[15px] sm:leading-[1.4]">
                                {product.name}
                            </Dialog.Description>
                            {caption && caption !== product.name && (
                                <p className="mt-[5px] truncate text-[10px] leading-[1.2] text-black/80 sm:text-[11px]">{caption}</p>
                            )}
                            {variant && (
                                <p className="mt-[13px] w-fit max-w-full rounded-xl border border-black/10 px-2 py-1 text-[11px] leading-[1.2]">
                                    {product.variant_label || "Opción"}: {variant.name}
                                </p>
                            )}
                            <p className="mt-6 font-serif text-sm leading-none font-medium tracking-[0.025rem] tabular-nums sm:text-lg sm:leading-none">
                                {quantity > 1 && <span>{quantity} × </span>}{formatPrice(variantPrice(product, variant))}
                            </p>
                        </div>
                    </Link>

                    <div className="flex flex-col gap-[13px]">
                        <Link href="/checkout" onClick={dismissLastAdded}
                            className={`${action} bg-black text-white hover:bg-transparent hover:text-black`}>
                            Finalizar compra
                        </Link>
                        <Dialog.Close className={`${action} bg-white text-black hover:bg-black hover:text-white`}>
                            Seguir comprando
                        </Dialog.Close>
                    </div>

                    <div className="mt-[34px] border-t border-black/10 pt-[21px] text-[13px] leading-[1.4]">
                        <p className="flex flex-wrap items-baseline justify-between gap-2">
                            <span>Subtotal de la bolsa ({itemCount} {itemCount === 1 ? "pieza" : "piezas"})</span>
                            <span className="font-serif text-base font-medium tabular-nums sm:text-lg">{formatPrice(total)}</span>
                        </p>
                        <p className="mt-2 text-black/75">
                            {remaining > 0
                                ? <>Envío gratis desde {formatThreshold(freeShippingThreshold)}. Te faltan <span className="font-semibold text-black">{formatPrice(remaining)}</span>.</>
                                : "Tu pedido tiene envío gratis."}
                        </p>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
