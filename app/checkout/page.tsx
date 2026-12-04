"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Check, Loader2, Lock } from "lucide-react"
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
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [giftWrap, setGiftWrap] = useState(false)
  const [giftMessage, setGiftMessage] = useState("")

  // Set initial payment method from query param if available
  useEffect(() => {
    if (methodParam === "whatsapp") {
      setPaymentMethod("whatsapp")
    }
  }, [methodParam])

  // Returned from Izypay with a failed or mismatched payment
  useEffect(() => {
    if (searchParams.get("payment") === "failed") {
      setError("No pudimos confirmar tu pago. No se realizó ningún cargo válido; intenta nuevamente o elige otro método.")
    }
  }, [searchParams])

  // Izypay states
  const [showIzypayModal, setShowIzypayModal] = useState(false)
  const [formToken, setFormToken] = useState("")
  const [publicKey, setPublicKey] = useState("")
  const [izyOrderNumber, setIzyOrderNumber] = useState("")
  const [izyOrder, setIzyOrder] = useState<{ id: string; token: string } | null>(null)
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
    if (showIzypayModal && publicKey) {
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
      document.body.appendChild(script)
    }
  }, [showIzypayModal, publicKey])

  // Redirect if cart is empty ONLY after localStorage has been loaded
  useEffect(() => {
    if (isInitialized && items.length === 0 && !loading) {
      router.push("/tienda")
    }
  }, [items, router, loading, isInitialized])

  const shippingCost = calculateShipping(total, shippingRules)
  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === paymentMethod) ?? PAYMENT_METHODS[0]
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
    setLoading(true)
    setError(null)
    setPaymentNotice(null)

    // Browsers only allow a new tab during the click itself, not after the network round-trip,
    // so the WhatsApp tab is opened now and pointed at the chat once the order exists.
    // If it is blocked, the confirmation page has its own WhatsApp button.
    let whatsappWindow: Window | null = null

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

        if (!sessionResponse.ok) {
          throw new Error(sessionData.error || "Error al inicializar la pasarela de pagos.")
        }

        // Configurar tokens y abrir el Modal de Pago
        setFormToken(sessionData.formToken)
        setPublicKey(sessionData.publicKey)
        setIzyOrderNumber(sessionData.orderNumber)
        setIzyOrder({ id: data.orderId, token: data.token })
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
    setPaymentNotice("El pago no se completó y no se realizó ningún cargo. Tu carrito sigue guardado: puedes intentarlo de nuevo o elegir otro método de pago.")
    if (izyOrder) {
      fetch(`/api/orders/${izyOrder.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: izyOrder.token }),
        keepalive: true,
      }).catch(() => {})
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
    <main className="min-h-screen bg-[#FAFAFA] text-black">
      {/* Focused checkout: no navigation, promos or footer competing with the purchase */}
      <header className="bg-white border-b border-black/5">
        <div className="container mx-auto px-4 max-w-6xl h-16 md:h-20 grid grid-cols-3 items-center">
          <Link href="/tienda" className="inline-flex items-center gap-2 text-[10px] md:text-xs font-bold uppercase tracking-widest text-black/60 hover:text-black transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Seguir comprando</span>
          </Link>
          <Link href="/" aria-label="Nezus, ir al inicio" className="justify-self-center font-serif font-thin text-3xl md:text-4xl leading-none tracking-normal">
            NEZUS
          </Link>
          <span className="justify-self-end inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-black/60">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Compra segura</span>
          </span>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 md:py-16 max-w-6xl">

        <h1 className="text-3xl md:text-4xl font-serif font-light mb-12 tracking-tight text-center md:text-left">
          Finalizar Compra
        </h1>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 md:p-8 border border-black/5 shadow-xs">
              {/* Shipping Information Section */}
              <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-6">
                  1. Información de Envío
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
                <h2 className="text-sm font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-6">
                  2. Método de Pago
                </h2>
                <div role="radiogroup" aria-label="Método de pago" className="grid md:grid-cols-2 gap-4">
                  {PAYMENT_METHODS.map((method) => {
                    const unavailable = method.id === "contraentrega" && !codAvailable
                    return (
                    <label
                      key={method.id}
                      className={`relative border p-4 flex flex-col justify-between transition-all duration-300 select-none rounded-none has-focus-visible:outline-2 has-focus-visible:outline-black has-focus-visible:outline-offset-2 ${unavailable ? "cursor-not-allowed opacity-60 border-black/10" : paymentMethod === method.id
                        ? "cursor-pointer border-black bg-black/5"
                        : "cursor-pointer border-black/10 hover:border-black/30"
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
                        className="sr-only peer"
                      />
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider">{method.label}</span>
                        {paymentMethod === method.id && <Check className="w-4 h-4 text-black" />}
                      </div>
                      <span id={`pm-${method.id}-desc`} className={`text-[10px] font-light leading-snug ${unavailable ? "text-danger" : "text-black/60"}`}>
                        {unavailable ? `No disponible para tu dirección: solo ${CASH_ON_DELIVERY_AREA_LABEL}.` : method.desc}
                      </span>
                    </label>
                    )
                  })}
                </div>

                <PaymentInstructions method={paymentMethod} config={siteConfig} businessPhone={businessPhone} />
              </div>

              <label className="flex items-start gap-3 text-xs text-black/70 font-light leading-relaxed cursor-pointer">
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
                      className="text-[10px] uppercase tracking-widest font-bold text-danger hover:text-black underline underline-offset-2 transition-colors"
                    >
                      Reintentar
                    </button>
                    <a
                      href={`https://wa.me/${businessPhone}?text=Hola%2C%20tuve%20un%20problema%20al%20hacer%20mi%20pedido%20en%20la%20web.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] uppercase tracking-widest font-bold text-black/60 hover:text-black underline underline-offset-2 transition-colors"
                    >
                      Contactar soporte
                    </a>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white border border-black hover:bg-white hover:text-black transition-all duration-500 rounded-none h-14 uppercase tracking-widest text-xs font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-3 animate-spin" />
                    Procesando Pedido...
                  </>
                ) : (
                  selectedMethod.cta
                )}
              </Button>
              <p className="text-[10px] text-black/60 text-center font-light">
                ¿Algún problema con tu compra?{" "}
                <Link href="/libro-reclamaciones" className="underline underline-offset-2 hover:text-black">Libro de Reclamaciones</Link>
              </p>
            </form>
          </div>

          {/* Summary Column — shows first on mobile (SC-05) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 order-1 lg:order-2">
            <div className="bg-white p-6 border border-black/5 shadow-xs space-y-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3">
                Resumen del Pedido
              </h2>

              {/* Items List */}
              <div className="divide-y divide-black/5 max-h-72 overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={cartLineKey(item)} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="relative w-16 h-20 bg-[#FAFAFA] overflow-hidden shrink-0 border border-black/5">
                      <Image
                        src={item.product.image_url || "/placeholder.svg"}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1 text-xs">
                      <div>
                        <h4 className="font-serif text-sm font-medium text-black leading-tight mb-1">{item.product.name}</h4>
                        {item.variant && (
                          <p className="text-black/70">{item.product.variant_label || "Opción"}: {item.variant.name}</p>
                        )}
                        <p className="text-black/60 font-light">Cantidad: {item.quantity}</p>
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
              <div className="border-t border-black/5 pt-4 space-y-3 text-xs">
                <div className="flex justify-between text-black/60">
                  <span className="uppercase tracking-wider">Subtotal</span>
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
                      className="flex justify-between text-success font-medium overflow-hidden"
                    >
                      <span className="uppercase tracking-wider">Descuento ({couponCode})</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex justify-between text-black/60">
                  <span className="uppercase tracking-wider">Envío</span>
                  <span className="font-medium">
                    {shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}
                  </span>
                </div>
                {giftCost > 0 && (
                  <div className="flex justify-between text-black/60">
                    <span className="uppercase tracking-wider">Empaque de regalo</span>
                    <span className="font-medium">{formatPrice(giftCost)}</span>
                  </div>
                )}
                {shippingCost > 0 && (
                  <p className="text-[10px] text-black/60 text-right leading-none font-light">
                    * Envío gratis a todo el Perú desde {formatThreshold(shippingRules.freeShippingThreshold)}
                  </p>
                )}
                <div className="flex justify-between items-end border-t border-black/5 pt-4">
                  <span className="text-sm font-bold uppercase tracking-widest">Total</span>
                  <span className="text-xl font-serif font-bold text-black">{formatPrice(orderTotal)}</span>
                </div>
              </div>
            </div>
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

            <h3 className="text-sm font-medium uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-6">
              Pago Seguro con Izypay
            </h3>

            <p className="text-[10px] text-black/60 mb-6 font-light uppercase tracking-widest">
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
      <p className="mt-4 text-[11px] text-black/60 font-light leading-relaxed">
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
    <div aria-live="polite" className="mt-4 p-4 bg-[#FAFAFA] border border-black/5 text-[11px] text-black/70 font-light leading-relaxed space-y-2">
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
