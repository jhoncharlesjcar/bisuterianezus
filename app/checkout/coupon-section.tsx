"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Tag, X, Check, Loader2 } from "lucide-react"

interface CouponSectionProps {
  subtotal: number
  appliedCoupon: string | null
  discountAmount: number
  onCouponApplied: (code: string, amount: number) => void
  onCouponRemoved: () => void
}

export function CouponSection({
  subtotal,
  appliedCoupon,
  discountAmount,
  onCouponApplied,
  onCouponRemoved,
}: CouponSectionProps) {
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `/api/coupons/validate?code=${encodeURIComponent(code.trim().toUpperCase())}&subtotal=${subtotal}`
      )
      const data = await response.json()

      if (!response.ok || !data.valid) {
        throw new Error(data.error || "Cupón no válido.")
      }

      onCouponApplied(code.trim().toUpperCase(), data.discount_amount)
      setCode("")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2.5">
      <h3 className="font-sans text-[13px] font-semibold tracking-[0.025rem] text-black flex items-center gap-2">
        <Tag className="w-3.5 h-3.5" />
        ¿Tienes un cupón de descuento?
      </h3>

      <AnimatePresence mode="wait">
        {!appliedCoupon ? (
          <motion.form
            key="input-form"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            onSubmit={handleApply}
            className="flex min-w-0 gap-2"
          >
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Código de cupón"
              aria-label="Código de cupón"
              autoComplete="off"
              autoCapitalize="characters"
              disabled={loading}
              className="min-w-0 w-full flex-1 h-11 px-2.5 border border-black/25 placeholder:text-black/60 focus:border-black focus:outline-none transition-colors text-base sm:text-sm rounded-none bg-white"
            />
            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="h-11 px-3 border border-black hover:bg-black hover:text-white transition-colors text-[13px] font-semibold disabled:text-black/60 disabled:border-black/25 disabled:bg-white disabled:cursor-not-allowed rounded-none flex items-center justify-center min-w-20"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                "Aplicar"
              )}
            </button>
          </motion.form>
        ) : (
          <motion.div
            key="success-badge"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex items-center justify-between p-4 bg-[#F5F5F0] border border-[#E0E0D0] text-sm"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-success" />
              </div>
              <div>
                <p className="font-medium text-black text-[13px] wrap-anywhere">
                  Cupón <span className="font-bold">{appliedCoupon}</span> aplicado
                </p>
                <p className="text-xs text-black/75">
                  Descuento obtenido: -S/ {discountAmount.toFixed(2)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCouponRemoved}
              className="text-black/60 hover:text-black transition-colors p-1"
              title="Eliminar cupón"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p role="alert" className="text-xs text-danger bg-danger/5 border border-danger/20 p-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-danger shrink-0" aria-hidden="true" />
              {error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
