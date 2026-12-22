"use client"

import { useId } from "react"
import { Minus, Plus } from "lucide-react"
import type { ProductVariant } from "@/lib/types"
import { cn, formatPrice } from "@/lib/utils"

interface VariantSelectorProps {
  label: string
  options: ProductVariant[]
  selectedId: string
  basePrice: number
  onChange: (id: string) => void
}

export function VariantSelector({ label, options, selectedId, basePrice, onChange }: VariantSelectorProps) {
  const name = useId()
  const longLabels = options.some(option => option.name.length > 7)
  const showPrices = options.some(option => option.price != null && Number(option.price) !== basePrice)
  const isColor = /^(color|tono|baño)$/i.test(label.trim())

  return (
    <fieldset className="min-w-0 border-b border-black/15 pb-[21px]">
      <legend className="mb-[14px] font-semibold">{label}</legend>
      <div className={cn("grid auto-rows-fr gap-[5px]",
        longLabels ? "grid-cols-2" : showPrices ? "grid-cols-3 lg:grid-cols-4" : "grid-cols-4 lg:grid-cols-5")}>
        {options.map(option => {
          const soldOut = option.stock_quantity <= 0
          return (
            <label key={option.id} className="relative min-w-0 cursor-pointer">
              <input type="radio" name={name} value={option.id} checked={selectedId === option.id}
                onChange={() => onChange(option.id)} className="peer sr-only" />
              <span className={cn(
                "flex h-full min-h-12 flex-col items-center justify-center gap-1 px-1 py-1.5 text-center leading-[1.2] wrap-anywhere transition-colors peer-checked:font-semibold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 lg:leading-[1.4]",
                isColor
                  ? "border-b-2 border-transparent bg-[#fafafa] hover:border-black/50 peer-checked:border-black"
                  : "border border-black/15 hover:border-black peer-checked:border-black peer-checked:inset-ring-1 peer-checked:inset-ring-black",
              )}>
                <span className={cn(soldOut && "text-black/60 line-through")}>{option.name}</span>
                {soldOut && <span className="sr-only">Agotado</span>}
                {showPrices && <span className="text-[11px] font-normal tracking-normal">{formatPrice(Number(option.price ?? basePrice))}</span>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

interface QuantitySelectorProps {
  quantity: number
  maximum: number
  onChange: (quantity: number) => void
}

export function QuantitySelector({ quantity, maximum, onChange }: QuantitySelectorProps) {
  const control = "grid h-full w-12 place-items-center transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-default disabled:text-black/35 disabled:hover:bg-transparent"
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-semibold">Cantidad</span>
      <div className="flex h-12 shrink-0 items-center border border-black/20" role="group" aria-label="Cantidad">
        <button type="button" className={control} aria-label="Reducir cantidad"
          disabled={quantity <= 1} onClick={() => onChange(quantity - 1)}>
          <Minus className="size-4" strokeWidth={1.25} aria-hidden />
        </button>
        <output className="w-8 text-center tabular-nums" aria-label="Cantidad seleccionada">{quantity}</output>
        <button type="button" className={control} aria-label="Aumentar cantidad"
          disabled={quantity >= maximum} onClick={() => onChange(quantity + 1)}>
          <Plus className="size-4" strokeWidth={1.25} aria-hidden />
        </button>
      </div>
    </div>
  )
}
