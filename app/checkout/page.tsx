"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Check, Loader2 } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { formatPrice } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { CheckoutForm } from "./checkout-form"
import { CouponSection } from "./coupon-section"
import { peruLocations } from "@/lib/peru-locations"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, total, itemCount, clearCart } = useCart()
  const { user, profile } = useAuth()
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form states
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("yape_plin")

  // Cascading location states
  const [regionKey, setRegionKey] = useState("")
  const [provinciaKey, setProvinciaKey] = useState("")
  const [distritoKey, setDistritoKey] = useState("")

  // Coupon states
  const [couponCode, setCouponCode] = useState<string | null>(null)
  const [discountAmount, setDiscountAmount] = useState(0)

  // Auto fill if user is logged in
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "")
      setPhone(profile.phone || "")
    }
  }, [profile])

  // Redirect if cart is empty and not loading
  useEffect(() => {
    if (items.length === 0 && !loading) {
      router.push("/tienda")
    }
  }, [items, router, loading])

  const shippingCost = total >= 150 ? 0 : 10
  const orderTotal = Math.max(0, total - discountAmount + shippingCost)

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

    if (!fullName || !phone || !address || !regionKey || !provinciaKey || !distritoKey) {
      setError("Por favor, completa todos los campos obligatorios del envío.")
      setLoading(false)
      return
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
          shipping_address_line1: address,
          shipping_city: shippingCity,
          shipping_state: regionLabel,
          shipping_postal_code: distritoKey, // Save UBIGEO in postal code
          payment_method: paymentMethod,
          notes,
          coupon_code: couponCode,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Algo salió mal al procesar tu pedido.")
      }

      // Clear local cart context on success
      clearCart()

      // Redirect to confirmation page with the order number
      router.push(`/pedido-confirmado?order=${data.orderNumber}`)
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="h-8 w-8 animate-spin text-black/50" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-black">
      <Header variant="solid" />

      <div className="container mx-auto px-4 py-24 md:py-32 max-w-6xl">
        {/* Back Link */}
        <Link href="/tienda" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black/60 hover:text-black transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" />
          Volver a la tienda
        </Link>

        <h1 className="text-3xl md:text-4xl font-serif font-light mb-12 tracking-tight text-center md:text-left">
          Finalizar Compra
        </h1>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 md:p-8 border border-black/5 shadow-xs">
              {/* Shipping Information Section */}
              <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-6">
                  1. Información de Envío
                </h2>
                <CheckoutForm
                  fullName={fullName}
                  setFullName={setFullName}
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
              </div>

              {/* Payment Method Section */}
              <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-6">
                  2. Método de Pago
                </h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { id: "yape_plin", label: "Yape / Plin", desc: "Pago rápido vía QR o número" },
                    { id: "transferencia", label: "Transferencia", desc: "BCP, BBVA, Interbank" },
                    { id: "contraentrega", label: "Contra Entrega", desc: "Solo Lima Metropolitana" }
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`relative border p-4 flex flex-col justify-between cursor-pointer transition-all duration-300 select-none rounded-none ${
                        paymentMethod === method.id
                          ? "border-black bg-black/5"
                          : "border-black/10 hover:border-black/30"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        className="sr-only"
                      />
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider">{method.label}</span>
                        {paymentMethod === method.id && <Check className="w-4 h-4 text-black" />}
                      </div>
                      <span className="text-[10px] text-black/60 font-light leading-snug">{method.desc}</span>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-medium uppercase tracking-wider">
                  {error}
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
                  "Realizar Pedido"
                )}
              </Button>
            </form>
          </div>

          {/* Summary Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-white p-6 border border-black/5 shadow-xs space-y-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3">
                Resumen del Pedido
              </h2>

              {/* Items List */}
              <div className="divide-y divide-black/5 max-h-72 overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={item.product.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="relative w-16 h-20 bg-[#FAFAFA] overflow-hidden shrink-0 border border-black/5">
                      <Image
                        src={item.product.image_url || "/placeholder.svg"}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1 text-xs">
                      <div>
                        <h4 className="font-serif text-sm font-medium text-black leading-tight mb-1">{item.product.name}</h4>
                        <p className="text-black/60 font-light">Cantidad: {item.quantity}</p>
                      </div>
                      <span className="font-medium text-black">{formatPrice(item.product.price * item.quantity)}</span>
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
                      className="flex justify-between text-emerald-600 font-medium overflow-hidden"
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
                {shippingCost > 0 && (
                  <p className="text-[10px] text-black/40 text-right leading-none font-light">
                    * Envío gratis a todo el Perú en compras mayores a S/150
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
    </main>
  )
}
