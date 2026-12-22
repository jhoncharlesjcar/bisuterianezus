"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, ChevronUp, Loader2, Lock, ShoppingBag } from "lucide-react"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { formatPrice } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { CheckoutForm } from "./checkout-form"
import { CouponSection } from "./coupon-section"
import { peruLocations } from "@/lib/peru-locations"
import { CASH_ON_DELIVERY_AREA_LABEL, cashOnDeliveryAvailable } from "@/lib/payment-rules"
import { useBusinessWhatsApp, useShippingRules, useSiteConfig } from "@/hooks/use-site-config"
import { cartLineKey, cartLineName, cartLinePrice } from "@/lib/variants"
import { calculateShipping, formatThreshold, getGiftWrap } from "@/lib/store-settings"

const PAYMENT_METHODS = [
  { id: "izypay", label: "Tarjeta de crédito o débito", desc: "Visa, Mastercard y American Express. Pago inmediato y seguro.", cta: "Continuar al pago con tarjeta" },
  { id: "yape_plin", label: "Yape / Plin", desc: "Paga desde tu celular y envíanos la constancia.", cta: "Confirmar pedido y pagar con Yape" },
  { id: "transferencia", label: "Transferencia bancaria", desc: "Depósito o transferencia a nuestras cuentas.", cta: "Confirmar pedido y transferir" },
  { id: "whatsapp", label: "Coordinar por WhatsApp", desc: "Te atendemos por chat para cerrar el pago.", cta: "Enviar pedido por WhatsApp" },
  { id: "contraentrega", label: "Contra entrega", desc: "Solo Lima Metropolitana. Pagas al recibir.", cta: "Confirmar pedido contra entrega" },
] as const

type CardOrder = { id: string; token: string }

async function cancelPendingCardOrder(order: CardOrder) {
  await fetch(`/api/orders/${order.id}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: order.token }),
    keepalive: true,
  }).catch(() => null) // Expired reservations are also released by the database.
}

function OrderSummary({ count, total, children }: { count: number; total: number; children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [desktop, setDesktop] = useState(true)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    if (!window.matchMedia) return
    const screen = window.matchMedia("(min-width: 64rem)")
    const sync = () => {
      setDesktop(screen.matches)
      if (screen.matches) setExpanded(false)
    }
    sync()
    screen.addEventListener("change", sync)
    return () => screen.removeEventListener("change", sync)
  }, [])

  const title = `Tu bolsa (${count} ${count === 1 ? "pieza" : "piezas"})`
  if (desktop) {
    return (
      <aside className="hidden lg:block min-w-0 sticky top-5 max-h-[calc(100dvh-40px-var(--cookie-height,0px))] overflow-y-auto bg-white p-5 space-y-4">
        <h2 className="font-sans text-base font-semibold leading-snug tracking-[0.025rem]">{title}</h2>
        {children}
      </aside>
    )
  }

  return (
    <Sheet open={expanded} onOpenChange={setExpanded}>
      <SheetTrigger className="fixed inset-x-0 bottom-[var(--cookie-height,0px)] z-40 flex items-center gap-2 bg-white px-4 min-h-16 pb-[env(safe-area-inset-bottom)] border-t border-black/15 text-[13px] text-left tracking-[0.025rem]">
        <ShoppingBag className="size-5 shrink-0" strokeWidth={1.4} aria-hidden />
        <span className="flex-1">{title}</span>
        <span className="font-semibold tabular-nums">{formatPrice(total)}</span>
        <ChevronUp className="size-4 shrink-0" aria-hidden />
      </SheetTrigger>
      <SheetContent side="bottom" closeLabel="Cerrar resumen" aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          // Opening the summary should not bring up the phone keyboard for the coupon.
          event.preventDefault()
          heading.current?.focus({ preventScroll: true })
        }}
        className="bg-white text-black max-h-[88dvh] overflow-auto gap-4 p-4 pb-[max(20px,env(safe-area-inset-bottom))] tracking-[0.025rem] [&>button]:size-11 [&>button]:grid [&>button]:place-items-center [&>button]:right-2 [&>button]:top-2">
        <SheetTitle ref={heading} tabIndex={-1} className="font-sans text-base tracking-[0.025rem] pr-11 py-1 outline-none">{title}</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  )
}

function CheckoutContent() {
  const router = useRouter()
  const businessPhone = useBusinessWhatsApp()
  const shippingRules = useShippingRules()
  const { config: siteConfig } = useSiteConfig()
  const searchParams = useSearchParams()
  const methodParam = searchParams ? searchParams.get("method") : null

  const { items, total, itemCount, clearCart, isInitialized } = useCart()
  const { user, profile } = useAuth()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form states
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("izypay")
  const [cardAvailable, setCardAvailable] = useState<boolean | null>(null)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [giftWrap, setGiftWrap] = useState(false)
  const [giftMessage, setGiftMessage] = useState("")

  // Set initial payment method from query param if available
  useEffect(() => {
    if (methodParam === "whatsapp") {
      setPaymentMethod("whatsapp")
    }
  }, [methodParam])

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/payments/izypay/session", { cache: "no-store", signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .catch(() => null)
      .then(data => {
        if (controller.signal.aborted) return
        const available = data?.available === true
        setCardAvailable(available)
        if (!available) setPaymentMethod(current => current === "izypay" ? "" : current)
      })
    return () => controller.abort()
  }, [])

  // Returned from Izypay with a failed or mismatched payment
  useEffect(() => {
    if (searchParams.get("payment") === "failed") {
      setError("No pudimos confirmar tu pago. Conservamos tu carrito. Si ves un cargo, contáctanos antes de volver a pagar.")
    }
  }, [searchParams])

  // Izypay states
  const [showIzypayModal, setShowIzypayModal] = useState(false)
  const [formToken, setFormToken] = useState("")
  const [publicKey, setPublicKey] = useState("")
  const [izyOrderNumber, setIzyOrderNumber] = useState("")
  const [izyOrder, setIzyOrder] = useState<CardOrder | null>(null)
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null)

  // Cascading location states
  const [regionKey, setRegionKey] = useState("")
  const [provinciaKey, setProvinciaKey] = useState("")
  const [distritoKey, setDistritoKey] = useState("")
  const codAvailable = cashOnDeliveryAvailable({
    regionKey,
    provinceCode: peruLocations.regions[regionKey]?.provincias[provinciaKey]?.code,
    ubigeo: distritoKey,
  })

  // Coupon states
  const [couponCode, setCouponCode] = useState<string | null>(null)
  const [discountAmount, setDiscountAmount] = useState(0)

  // Auto fill if user is logged in
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "")
      setPhone(profile.phone || "")
    }
    if (user?.email) {
      setEmail(user.email)
    }
  }, [profile, user])

  // Load Izypay krypton SDK script dynamically when modal is opened
  useEffect(() => {
    if (showIzypayModal && publicKey && izyOrder) {
      // 1. Load stylesheet for the payment gateway
      let link = document.querySelector('link[href*="kr-payment-form"]') as HTMLLinkElement
      if (!link) {
        link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://api.micuentaweb.pe/static/js/krypton-client/V4.0/stable/kr-payment-form.css"
        document.head.appendChild(link)
      }

      // 2. Load script
      let script = document.querySelector('script[src*="kr-payment-form"]')
      if (script) {
        script.remove() // Re-load to ensure correct keys/formToken
      }

      script = document.createElement("script")
      script.setAttribute("src", "https://api.micuentaweb.pe/static/js/krypton-client/V4.0/stable/kr-payment-form.min.js")
      script.setAttribute("kr-public-key", publicKey)
      script.setAttribute("kr-post-url-success", "/api/payments/izypay/verify")
      script.addEventListener("error", onLoadError)
      document.body.appendChild(script)
      function onLoadError() {
        setShowIzypayModal(false)
        setError("No se pudo cargar el formulario de tarjeta. Puedes intentarlo de nuevo o elegir otro método.")
        if (izyOrder) void cancelPendingCardOrder(izyOrder)
        setIzyOrder(null)
      }
      return () => script.removeEventListener("error", onLoadError)
    }
  }, [showIzypayModal, publicKey, izyOrder])

  // Redirect if cart is empty ONLY after localStorage has been loaded
  useEffect(() => {
    if (isInitialized && items.length === 0 && !loading) {
      router.push("/tienda")
    }
  }, [items, router, loading, isInitialized])

  const shippingCost = calculateShipping(total, shippingRules)
  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === paymentMethod)
  const giftRules = getGiftWrap(siteConfig)
  const giftCost = giftWrap && giftRules.enabled ? giftRules.price : 0
  const orderTotal = Math.max(0, total - discountAmount + shippingCost + giftCost)

  const handleCouponApplied = (code: string, amount: number) => {
    setCouponCode(code)
    setDiscountAmount(amount)
  }

  const handleCouponRemoved = () => {
    setCouponCode(null)
    setDiscountAmount(0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMethod || (paymentMethod === "izypay" && !cardAvailable)) {
      setError("Selecciona un método de pago disponible.")
      return
    }
    setLoading(true)
    setError(null)
    setPaymentNotice(null)

    // Browsers only allow a new tab during the click itself, not after the network round-trip,
    // so the WhatsApp tab is opened now and pointed at the chat once the order exists.
    // If it is blocked, the confirmation page has its own WhatsApp button.
    let whatsappWindow: Window | null = null
    let pendingCard: CardOrder | null = null

    if (!fullName || !phone || !email || !address || !regionKey || !provinciaKey || !distritoKey) {
      setError("Por favor, completa todos los campos obligatorios del envío.")
      setLoading(false)
      return
    }

    if (paymentMethod === "contraentrega" && !codAvailable) {
      setError(`El pago contra entrega solo está disponible en ${CASH_ON_DELIVERY_AREA_LABEL}. Elige otro método de pago.`)
      setLoading(false)
      return
    }

    if (!acceptedTerms) {
      setError("Para continuar, acepta los Términos y Condiciones y la Política de Privacidad.")
      setLoading(false)
      return
    }

    if (paymentMethod === "whatsapp") {
      whatsappWindow = window.open("about:blank", "_blank")
    }

    try {
      // Build shipping location labels from keys
      const regionLabel = peruLocations.regions[regionKey]?.label || ""
      const provinciaLabel = regionKey && provinciaKey && peruLocations.regions[regionKey]?.provincias[provinciaKey]
        ? peruLocations.regions[regionKey].provincias[provinciaKey].label
        : ""
      const distritosWithUbigeo = regionKey && provinciaKey && peruLocations.regions[regionKey]?.provincias[provinciaKey]
        ? peruLocations.regions[regionKey].provincias[provinciaKey].distritosWithUbigeo
        : []
      const distritoLabel = distritoKey
        ? distritosWithUbigeo.find(d => d.code === distritoKey)?.label || ""
        : ""

      const shippingCity = provinciaLabel && distritoLabel ? `${provinciaLabel} / ${distritoLabel}` : ""

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items,
          subtotal: total,
          discount_amount: discountAmount,
          shipping_cost: shippingCost,
          total: orderTotal,
          shipping_full_name: fullName,
          shipping_phone: phone,
          shipping_email: email,
          shipping_address_line1: address,
          shipping_city: shippingCity,
          shipping_state: regionLabel,
          shipping_postal_code: distritoKey, // Save UBIGEO in postal code
          payment_method: paymentMethod,
          notes,
          coupon_code: couponCode,
          accepted_terms: acceptedTerms,
          gift_wrap: giftWrap && giftRules.enabled,
          gift_message: giftWrap && giftRules.enabled ? giftMessage : "",
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Algo salió mal al procesar tu pedido.")
      }

      if (paymentMethod === "izypay") {
        pendingCard = { id: data.orderId, token: data.token }
        // Inicializar pasarela de pagos Izypay solicitando sesión
        const sessionResponse = await fetch("/api/payments/izypay/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: data.orderId,
            token: data.token,
          }),
        })

        const sessionData = await sessionResponse.json()

        if (!sessionResponse.ok || !sessionData.formToken || !sessionData.publicKey) {
          throw new Error(sessionData.error || "Error al inicializar la pasarela de pagos.")
        }

        // Configurar tokens y abrir el Modal de Pago
        setFormToken(sessionData.formToken)
        setPublicKey(sessionData.publicKey)
        setIzyOrderNumber(sessionData.orderNumber)
        setIzyOrder(pendingCard)
        try { sessionStorage.setItem("nezus-card-order", pendingCard.id) } catch { /* Storage disabled */ }
        setShowIzypayModal(true)
        setLoading(false)
      } else if (paymentMethod === "whatsapp") {
        // Redirigir a WhatsApp con todos los detalles ingresados
        const message = `¡Hola Nezus! ✨ He realizado un pedido en la web.\n\n` +
          `📝 *Detalles del Pedido:*\n` +
          `• *Orden:* ${data.orderNumber}\n` +
          `• *Cliente:* ${fullName}\n` +
          `• *Teléfono:* ${phone}\n` +
          `• *Correo:* ${email}\n` +
          `• *Dirección:* ${address}\n` +
          `• *Ciudad/Distrito:* ${shippingCity}, ${regionLabel}\n` +
          `• *Notas/Referencia:* ${notes || "Ninguna"}\n` +
          (giftWrap && giftRules.enabled ? `• *Empaque de regalo:* Sí${giftMessage.trim() ? ` — tarjeta: "${giftMessage.trim()}"` : ""}\n` : "") +
          `• *Total:* ${formatPrice(orderTotal)}\n\n` +
          `🛍️ *Productos:*\n` +
          items.map(item => `* ${cartLineName(item)} (x${item.quantity}) - ${formatPrice(cartLinePrice(item) * item.quantity)}`).join("\n") +
          `\n\nDeseo coordinar el pago por este medio.`

        const whatsappUrl = `https://wa.me/${businessPhone}?text=${encodeURIComponent(message)}`

        clearCart()
        if (whatsappWindow) {
          whatsappWindow.opener = null
          whatsappWindow.location.href = whatsappUrl
        }
        router.push(`/pedido-confirmado?id=${data.orderId}&token=${data.token}`)
      } else {
        // Método offline tradicional (Yape, Transferencia, Contraentrega)
        clearCart()
        router.push(`/pedido-confirmado?id=${data.orderId}&token=${data.token}`)
      }
    } catch (err: any) {
      whatsappWindow?.close()
      if (pendingCard) await cancelPendingCardOrder(pendingCard)
      const msg = err.message || ""
      // CK-01: Differentiated error messages
      if (msg.toLowerCase().includes("stock") || msg.includes("409")) {
        setError("Uno o más productos se agotaron mientras completabas tu compra. Revisa tu carrito e intenta de nuevo.")
      } else if (msg.includes("429")) {
        setError("Demasiados intentos. Espera unos segundos y vuelve a intentarlo.")
      } else {
        setError(msg || "Ocurrió un error al procesar tu pedido. Por favor intenta de nuevo o contáctanos por WhatsApp.")
      }
      setLoading(false)
    }
  }

  // Closing the card form without paying keeps the cart: the customer can retry or pick
  // another method. The unpaid order is cancelled so its reserved stock is released at once.
  const closeIzypayModal = () => {
    setShowIzypayModal(false)
    setPaymentNotice("Cerraste el formulario de pago. Tu carrito sigue guardado. Si ya autorizaste el pago, comprueba su estado antes de reintentar.")
    if (izyOrder) {
      void cancelPendingCardOrder(izyOrder)
      setIzyOrder(null)
    }
  }

  useEffect(() => {
    if (!showIzypayModal) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeIzypayModal()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  })

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="w-full max-w-md p-8 space-y-6 animate-pulse">
          <div className="h-4 bg-black/5 w-1/3 mx-auto" />
          <div className="h-64 bg-black/5 w-full" />
          <div className="h-12 bg-black/5 w-full" />
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#f2efe9] text-black tracking-[0.025rem] pb-[calc(6rem+var(--cookie-height,0px)+env(safe-area-inset-bottom))] lg:pb-[calc(3rem+var(--cookie-height,0px))]">
      {/* Focused checkout: no navigation, promos or footer competing with the purchase */}
      <header className="bg-white border-b border-black/5">
        <div className="mx-auto px-3 md:px-7 max-w-[1920px] h-[52px] md:h-14 grid grid-cols-[auto_1fr_auto] sm:grid-cols-3 items-center">
          <Link href="/tienda" aria-label="Volver a la tienda" className="inline-flex size-11 sm:w-fit items-center gap-2 text-[13px] text-black/80 hover:text-black transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Seguir comprando</span>
          </Link>
          <Link href="/" aria-label="Nezus, ir al inicio" className="sm:justify-self-center font-serif font-normal text-[26px] md:text-[32px] leading-none tracking-normal">
            NEZUS
          </Link>
          <span className="justify-self-end inline-flex items-center gap-1.5 text-xs md:text-[13px]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Compra segura</span>
          </span>
        </div>
      </header>

      <div className="mx-auto px-2 sm:px-6 max-w-2xl lg:max-w-[926px]">

        <h1 className="collection-title text-center py-7 lg:py-12">
          Finalizar compra
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-7 items-start">
          <OrderSummary count={itemCount} total={orderTotal}>
            {/* Items List */}
            <div className="divide-y divide-black/10 lg:max-h-72 lg:overflow-y-auto bg-[#fafafa] px-3">
              {items.map((item) => (
                <div key={cartLineKey(item)} className="flex gap-3 py-3">
                  <div className="relative size-20 overflow-hidden shrink-0">
                    <Image
                      src={item.product.image_url || "/placeholder.svg"}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1 justify-center text-xs wrap-anywhere">
                    <div>
                      <h3 className="font-sans text-[13px] font-normal text-black leading-snug tracking-[0.025rem] mb-1">{item.product.name}</h3>
                      {item.variant && (
                        <p className="text-black/70">{item.product.variant_label || "Opción"}: {item.variant.name}</p>
                      )}
                      <p className="text-black/75">Cantidad: {item.quantity}</p>
                    </div>
                    <span className="font-medium text-black">{formatPrice(cartLinePrice(item) * item.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Coupon Section */}
            <CouponSection
              subtotal={total}
              appliedCoupon={couponCode}
              discountAmount={discountAmount}
              onCouponApplied={handleCouponApplied}
              onCouponRemoved={handleCouponRemoved}
            />

            {/* Subtotal, Shipping, Total */}
            <div className="bg-[#fafafa] p-3.5 space-y-2.5 text-[13px] tabular-nums">
              <div className="flex justify-between gap-2 text-black/85">
                <span>Subtotal</span>
                <span className="font-medium">{formatPrice(total)}</span>
              </div>

              {/* Coupon discount line */}
              <AnimatePresence>
                {discountAmount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="flex justify-between gap-2 wrap-anywhere text-success font-medium"
                  >
                    <span>Descuento ({couponCode})</span>
                    <span className="shrink-0">-{formatPrice(discountAmount)}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-between gap-2 text-black/85">
                <span>Envío</span>
                <span className="font-medium">
                  {shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}
                </span>
              </div>
              {giftCost > 0 && (
                <div className="flex justify-between gap-2 text-black/85">
                  <span>Empaque de regalo</span>
                  <span className="font-medium">{formatPrice(giftCost)}</span>
                </div>
              )}
              {shippingCost > 0 && (
                <p className="text-xs text-black/70 leading-snug">
                  * Envío gratis a todo el Perú desde {formatThreshold(shippingRules.freeShippingThreshold)}
                </p>
              )}
              <div className="flex flex-wrap gap-2 justify-between items-end border-t border-black/10 pt-4">
                <span className="text-sm font-semibold">Total</span>
                <span className="text-sm font-semibold text-black">{formatPrice(orderTotal)}</span>
              </div>
            </div>
          </OrderSummary>

          {/* Form Column */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <form onSubmit={handleSubmit} className="bg-white px-4 py-6 sm:px-10 sm:py-8 space-y-7">
              {/* Shipping Information Section */}
              <div>
                <h2 className="font-sans text-base font-semibold tracking-[0.025rem] leading-snug mb-5">
                  1. Información de envío
                </h2>
                <CheckoutForm
                  fullName={fullName}
                  setFullName={setFullName}
                  email={email}
                  setEmail={setEmail}
                  isGuest={!user}
                  phone={phone}
                  setPhone={setPhone}
                  address={address}
                  setAddress={setAddress}
                  notes={notes}
                  setNotes={setNotes}
                  regionKey={regionKey}
                  setRegionKey={setRegionKey}
                  provinciaKey={provinciaKey}
                  setProvinciaKey={setProvinciaKey}
                  distritoKey={distritoKey}
                  setDistritoKey={setDistritoKey}
                />

                {giftRules.enabled && (
                  <div className="mt-8 border border-black/10 bg-white p-5 space-y-4">
                    <label htmlFor="co-gift" className="flex items-start gap-3 cursor-pointer">
                      <input
                        id="co-gift"
                        type="checkbox"
                        checked={giftWrap}
                        onChange={(e) => setGiftWrap(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-black"
                      />
                      <span>
                        <span className="block text-sm text-black">
                          Empaque de regalo {giftRules.price > 0 ? `(${formatPrice(giftRules.price)})` : "sin costo"}
                        </span>
                        <span className="block text-xs text-black/60 mt-0.5">Con una tarjeta con tu mensaje.</span>
                      </span>
                    </label>
                    {giftWrap && (
                      <div className="space-y-1.5">
                        <label htmlFor="co-gift-message" className="text-xs text-black/70">Mensaje para la tarjeta (opcional)</label>
                        <textarea
                          id="co-gift-message"
                          name="gift_message"
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value.slice(0, 200))}
                          maxLength={200}
                          rows={3}
                          aria-describedby="co-gift-count"
                          placeholder="Ej. Feliz aniversario, con todo mi cariño."
                          className="w-full border border-black/15 bg-transparent p-3 text-sm focus:outline-none focus:border-black"
                        />
                        <p id="co-gift-count" className="text-[11px] text-black/60 text-right tabular-nums">{giftMessage.length}/200</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Payment Method Section */}
              <div>
                <h2 className="font-sans text-base font-semibold tracking-[0.025rem] leading-snug mb-5">
                  2. Método de pago
                </h2>
                <div role="radiogroup" aria-label="Método de pago" className="grid gap-3">
                  {PAYMENT_METHODS.map((method) => {
                    const unavailable = (method.id === "contraentrega" && !codAvailable) ||
                      (method.id === "izypay" && cardAvailable === false)
                    return (
                    <label
                      key={method.id}
                      className={`relative border py-3 px-4 pl-12 flex flex-col transition-colors duration-300 select-none rounded-none has-focus-visible:outline-2 has-focus-visible:outline-black has-focus-visible:outline-offset-2 ${unavailable ? "cursor-not-allowed bg-[#fafafa] text-black/70 border-black/10" : paymentMethod === method.id
                        ? "cursor-pointer border-black bg-[#faf9f6]"
                        : "cursor-pointer border-black/20 hover:border-black/60"
                        }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        disabled={unavailable && paymentMethod !== method.id}
                        aria-describedby={`pm-${method.id}-desc`}
                        className="absolute left-4 top-4 size-4 accent-black"
                      />
                      <span className="text-sm font-semibold mb-1">{method.label}</span>
                      <span id={`pm-${method.id}-desc`} className={`text-[13px] leading-snug ${unavailable ? "text-[#883e35]" : "text-black/75"}`}>
                        {unavailable ? (method.id === "izypay" ? "Temporalmente no disponible. Elige otro método de pago."
                          : `No disponible para tu dirección: solo ${CASH_ON_DELIVERY_AREA_LABEL}.`) : method.desc}
                      </span>
                    </label>
                    )
                  })}
                </div>

                {selectedMethod && <PaymentInstructions method={paymentMethod} config={siteConfig} businessPhone={businessPhone} />}
              </div>

              <label className="flex items-start gap-3 text-[13px] text-black/80 leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-black shrink-0"
                />
                <span>
                  He leído y acepto los{" "}
                  <Link href="/terminos" target="_blank" className="underline underline-offset-2 text-black">Términos y Condiciones</Link>{" "}
                  y la{" "}
                  <Link href="/politica-privacidad" target="_blank" className="underline underline-offset-2 text-black">Política de Privacidad</Link>,
                  y autorizo el uso de mis datos para procesar y entregar este pedido.
                </span>
              </label>

              {paymentNotice && !error && (
                <div role="status" className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
                  <p>{paymentNotice}</p>
                </div>
              )}

              {error && (
                <div role="alert" className="p-4 bg-danger/5 border border-danger/20 text-danger text-sm space-y-3">
                  <p>{error}</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => { setError(null); setLoading(false) }}
                      className="text-[13px] font-semibold text-danger hover:text-black underline underline-offset-2 transition-colors"
                    >
                      Reintentar
                    </button>
                    <a
                      href={`https://wa.me/${businessPhone}?text=Hola%2C%20tuve%20un%20problema%20al%20hacer%20mi%20pedido%20en%20la%20web.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[13px] font-semibold text-black/60 hover:text-black underline underline-offset-2 transition-colors"
                    >
                      Contactar soporte
                    </a>
                  </div>
                </div>
              )}

              <p className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-5 lg:hidden" aria-live="polite">
                <span>Total del pedido</span>
                <strong className="text-base tabular-nums">{formatPrice(orderTotal)}</strong>
              </p>
              <Button
                type="submit"
                disabled={loading || !selectedMethod || (paymentMethod === "izypay" && !cardAvailable)}
                className="w-full whitespace-normal min-h-12 h-auto py-3 bg-black text-white border border-black hover:bg-white hover:text-black transition-colors duration-300 rounded-none text-sm tracking-[0.025rem] font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-3 animate-spin" />
                    Procesando Pedido...
                  </>
                ) : (
                  selectedMethod?.cta ?? "Elige un método de pago"
                )}
              </Button>
              <p className="text-xs text-black/70 text-center">
                ¿Algún problema con tu compra?{" "}
                <Link href="/libro-reclamaciones" className="underline underline-offset-2 hover:text-black">Libro de Reclamaciones</Link>
              </p>
            </form>
          </div>

        </div>
      </div>

      {/* Izypay Modal Overlay */}
      {showIzypayModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pago con tarjeta"
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-300"
        >
          <div className="bg-white p-6 md:p-8 max-w-md w-full border border-black/5 shadow-2xl relative animate-in zoom-in-95 duration-300">
            <button
              type="button"
              aria-label="Cerrar sin pagar"
              onClick={closeIzypayModal}
              className="absolute top-4 right-4 text-black/60 hover:text-black transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="font-sans text-base font-semibold tracking-[0.025rem] text-black border-b border-black/5 pb-3 mb-6">
              Pago Seguro con Izypay
            </h3>

            <p className="text-[13px] text-black/70 mb-6">
              Pedido: <span className="font-bold text-black">{izyOrderNumber}</span>
            </p>

            {/* Izypay Embedded Payment Form Container */}
            <div className="min-h-62.5 flex items-center justify-center">
              <div
                className="kr-embedded w-full"
                kr-form-token={formToken}
                kr-post-url-success="/api/payments/izypay/verify"
              >
                {/* Los campos se inyectarán de forma segura por krypton-client */}
                <div className="kr-pan"></div>
                <div className="kr-expiry"></div>
                <div className="kr-security-code"></div>
                <button className="kr-payment-button">Pagar Ahora</button>
                <div className="kr-form-error"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

type PaymentConfig = {
  yape_number?: string | null
  yape_holder?: string | null
  bank_transfer_details?: string | null
} | null

/** What happens after confirming with an offline method, shown before the customer commits. */
function PaymentInstructions({ method, config, businessPhone }: { method: string; config: PaymentConfig; businessPhone: string }) {
  if (method === "izypay") {
    return (
      <p className="mt-4 text-[13px] text-black/75 leading-relaxed">
        Al continuar se abrirá el formulario de pago seguro. Tu pedido se confirma cuando el banco aprueba el pago.
      </p>
    )
  }

  let body: React.ReactNode = null
  if (method === "yape_plin") {
    body = config?.yape_number ? (
      <>
        <p>Yapea o plinea el total al <strong className="font-medium text-black">{config.yape_number}</strong>{config.yape_holder ? <> a nombre de <strong className="font-medium text-black">{config.yape_holder}</strong></> : null}.</p>
        <p>Luego envíanos la captura por WhatsApp al {businessPhone} indicando tu número de pedido.</p>
      </>
    ) : (
      <p>Al confirmar te enviaremos por WhatsApp el número de Yape/Plin para que realices el pago.</p>
    )
  } else if (method === "transferencia") {
    body = config?.bank_transfer_details ? (
      <>
        <p className="whitespace-pre-line text-black">{config.bank_transfer_details}</p>
        <p>Envíanos la constancia por WhatsApp al {businessPhone} indicando tu número de pedido.</p>
      </>
    ) : (
      <p>Al confirmar te enviaremos por WhatsApp los datos de nuestras cuentas bancarias.</p>
    )
  } else if (method === "whatsapp") {
    body = <p>Se abrirá WhatsApp con el detalle de tu pedido para coordinar el pago con nuestro equipo.</p>
  } else if (method === "contraentrega") {
    body = <p>Disponible solo en Lima Metropolitana. Pagas al recibir tu pedido.</p>
  }

  return (
    <div aria-live="polite" className="mt-4 p-4 bg-[#FAFAFA] border border-black/5 text-sm text-black/75 leading-relaxed space-y-2">
      {body}
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="h-8 w-8 animate-spin text-black/60" strokeWidth={1} />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}
