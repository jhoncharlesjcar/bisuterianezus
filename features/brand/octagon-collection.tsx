'use client'

import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import Image from 'next/image'
import Link from 'next/link'
import { AnimatedLine } from '@/components/ui/text-reveal'
import { useStudioConfig } from '@/features/studio/components/shell/studio-preview-provider'
import { AnimatedTitle } from "@/components/ui/animated-title"

// ─────────────────────────────────────────────────────────────────────────────
//  OctagonCollection
//  Editorial full-bleed section: image (left) + rich text panel (right).
//  Data-driven via Experience Studio "Promociones" module (config.promotions[0]).
//  Fallback values ensure it always renders even without Studio config.
// ─────────────────────────────────────────────────────────────────────────────

const FALLBACK = {
  eyebrow: 'Colección Octagon',
  headline: 'La colección',
  headlineEm: 'Octagon',
  body: 'Geometría que seduce. Cada pieza de la colección Octagon traduce las líneas puras del octágono en joyería de bisutería de alta precisión — forjada para mujeres que conocen el poder del detalle.',
  image: '/images/lifestyle/lifestyle-aretes-filigrana-perlas-caja.png',
  ctaPrimary: { label: 'Comprar ahora', href: '/tienda?category=coleccion-octagon' },
  ctaSecondary: { label: 'Descubrir más', href: '/tienda' },
}

export function OctagonCollection() {

  // ── Pull first promotion from Studio config (BUG-03 fix) ───────────────────
  const { config } = useStudioConfig()
  const promo = config?.promotions?.promotions?.[0]

  const eyebrow = promo?.subtitle || FALLBACK.eyebrow
  const headline = promo?.title || `${FALLBACK.headline}\n${FALLBACK.headlineEm}`
  const body = promo?.description || FALLBACK.body
  const imageUrl = promo?.image_url || FALLBACK.image
  const ctaHref = promo?.link || FALLBACK.ctaPrimary.href

  const reveal = useScrollReveal()

  return (
    <section
      id="octagon-collection"
      className="w-full overflow-hidden bg-white"
    >
      <div ref={reveal} data-reveal="campaign" className="campaign-grid grid lg:grid-cols-2 gap-0 items-stretch w-full">

        {/* ── Left: Full-bleed image  ── */}
        <div
          className="relative overflow-hidden w-full lg:min-h-[min(50vw,56rem)] bg-neutral-100"
        >
          <div
            className="absolute inset-0"
          >
            <Image
              src={imageUrl}
              alt={`La colección ${headline} — Nezus Bisutería`}
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
        </div>

        {/* ── Right: Text editorial panel ── */}
        <div
          className="campaign-panel bg-white"
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-4">
            <AnimatedLine className="w-8 text-black/25" direction="right" />
            <span
              className="collection-caption text-black"
            >
              {eyebrow}
            </span>
          </div>

          {/* Headline */}
          <AnimatedTitle
            text={headline}
            theme="light"
            className="campaign-title text-black"
          />

          {/* Body copy */}
          <p
            className="campaign-copy text-black"
          >
            {body}
          </p>

          {/* CTAs */}
          <div
            className="flex flex-col items-start"
          >
            <Link
              href={ctaHref}
              className="campaign-link hover:opacity-70 text-black"
            >
              Comprar ahora
            </Link>
            <Link
              href={FALLBACK.ctaSecondary.href}
              className="campaign-link hover:opacity-70 text-black"
            >
              Descubrir más
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}
