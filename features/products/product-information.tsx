"use client"

import type { ReactNode } from "react"
import { Lock, Minus, Plus } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useSiteConfig } from "@/hooks/use-site-config"
import { productReference } from "@/lib/product-presentation"
import { normalizeSpecs, specRows } from "@/lib/product-specs"
import { formatThreshold, getGiftWrap, getShippingRules } from "@/lib/store-settings"
import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/utils"

function Indicator() {
  return (
    <span aria-hidden className="shrink-0">
      <Plus className="size-4 group-aria-expanded:hidden" strokeWidth={1.25} />
      <Minus className="hidden size-4 group-aria-expanded:block" strokeWidth={1.25} />
    </span>
  )
}

function InformationRow({ value, title, children }: { value: string; title: string; children: ReactNode }) {
  return (
    <AccordionItem value={value} className="border-[#bab8b6]">
      <AccordionTrigger
        Icon={Indicator}
        className="group items-center rounded-none px-[13px] pt-[21px] pb-[26px] font-sans text-sm leading-[1.2] font-normal tracking-[0.025rem] transition-colors hover:no-underline focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset aria-expanded:font-semibold lg:leading-[1.4]"
      >
        {title}
      </AccordionTrigger>
      <AccordionContent className="px-[13px] pb-[22px] leading-[1.4] whitespace-pre-line">
        {children}
      </AccordionContent>
    </AccordionItem>
  )
}

export function ProductInformation({ product }: { product: Product }) {
  const { config } = useSiteConfig()
  const { freeShippingThreshold } = getShippingRules(config)
  const giftWrap = getGiftWrap(config)
  const description = product.description?.trim() || product.short_description?.trim()
  const { care } = normalizeSpecs(product.details)
  const details = [
    { label: "Referencia", value: productReference(product) },
    ...(product.category?.name ? [{ label: "Categoría", value: product.category.name }] : []),
    ...specRows(product.details),
  ]

  return (
    <div className="mt-2 bg-white px-[21px] py-[34px] text-black lg:px-[clamp(24px,2.35vw,44px)]">
      <Accordion
        key={product.id}
        type="single"
        collapsible
        defaultValue={description ? "descripcion" : "detalles"}
        className="border-y border-[#bab8b6] font-sans tracking-[0.025rem] wrap-anywhere motion-reduce:[&_[data-slot=accordion-content]]:animate-none"
      >
        {description && <InformationRow value="descripcion" title="Descripción">{description}</InformationRow>}
        <InformationRow value="detalles" title="Detalles de la pieza">
          <ul className="list-disc pl-[18px]">
            {details.map(({ label, value }) => <li key={label}>{label}: {value}</li>)}
          </ul>
        </InformationRow>
        {care && <InformationRow value="cuidados" title="Cuidados">{care}</InformationRow>}
        <InformationRow value="envios" title="Envíos">
          {config?.shipping_policy?.trim() || `Envío asegurado a todo el Perú. Gratis en compras desde ${formatThreshold(freeShippingThreshold)}.`}
        </InformationRow>
        <InformationRow value="devoluciones" title="Cambios y devoluciones">
          {config?.return_policy?.trim() || "Cambios sin costo dentro de los 7 días si la pieza presenta algún defecto de fabricación."}
        </InformationRow>
        {giftWrap.enabled && (
          <InformationRow value="regalo" title="Empaque de regalo">
            Al finalizar la compra puedes pedir empaque de regalo{giftWrap.price > 0 ? ` (${formatPrice(giftWrap.price)})` : " sin costo"} con una tarjeta con tu mensaje.
          </InformationRow>
        )}
      </Accordion>
      <p className="flex items-center gap-2 px-[13px] pt-5 text-xs text-black/70">
        <Lock className="size-3.5 shrink-0" strokeWidth={1.25} aria-hidden /> Pago seguro y datos protegidos.
      </p>
    </div>
  )
}
