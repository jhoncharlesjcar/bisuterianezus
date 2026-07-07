'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { RevealWrapper, AnimatedLine } from '@/components/ui/text-reveal'
import { useStudioConfig } from '@/features/studio/components/shell/studio-preview-provider'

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

const FONT = '"ITC Novarese Pro Medium","ITC Novarese Pro","Novarese Pro","ITC Novarese","Novarese",serif'

export function OctagonCollection() {
  const containerRef = useRef<HTMLDivElement>(null)

  // ── Pull first promotion from Studio config (BUG-03 fix) ───────────────────
  const { config } = useStudioConfig()
  const promo = config?.promotions?.promotions?.[0]

  const eyebrow = promo?.subtitle || FALLBACK.eyebrow
  const headline = promo?.title || FALLBACK.headline
  const body = promo?.description || FALLBACK.body
  const imageUrl = promo?.image_url || FALLBACK.image
  const ctaHref = promo?.link || FALLBACK.ctaPrimary.href

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <section
      id="octagon-collection"
      ref={containerRef}
      className="w-full overflow-hidden bg-white border-b border-black/5"
    >
      <div className="grid lg:grid-cols-2 gap-0 items-stretch w-full">

        {/* ── Left: Full-bleed image with parallax ── */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          className="relative overflow-hidden w-full min-h-[440px] lg:min-h-[680px] bg-neutral-100"
        >
          <motion.div
            style={{ y: imageY }}
            className="absolute inset-[-8%] w-[116%] h-[116%]"
          >
            <Image
              src={imageUrl}
              alt={`La colección ${headline} — Nezus Bisutería`}
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </motion.div>
        </motion.div>

        {/* ── Right: Text editorial panel ── */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white p-8 md:p-16 lg:p-24 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8"
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-4">
            <AnimatedLine className="w-8 text-black/25" direction="right" />
            <span
              className="text-[10px] font-bold tracking-[0.4em] uppercase text-black/45"
              style={{ fontFamily: FONT }}
            >
              {eyebrow}
            </span>
          </div>

          {/* Headline */}
          <RevealWrapper>
            <h2
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-black tracking-wide leading-[1.08]"
              style={{ fontFamily: FONT }}
            >
              {headline}
              <br />
              <span className="itc novarese">{FALLBACK.headlineEm}</span>
            </h2>
          </RevealWrapper>

          {/* Body copy */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="max-w-md text-sm md:text-base text-black/70 font-light leading-relaxed tracking-wide"
            style={{ fontFamily: FONT }}
          >
            {body}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="flex flex-col gap-4 pt-2"
          >
            <Link
              href={ctaHref}
              className="underline underline-offset-4 hover:opacity-60 transition-opacity text-xs font-bold tracking-[0.2em] uppercase text-black self-start"
              style={{ fontFamily: FONT }}
            >
              Comprar ahora
            </Link>
            <Link
              href={FALLBACK.ctaSecondary.href}
              className="underline underline-offset-4 hover:opacity-60 transition-opacity text-xs font-bold tracking-[0.2em] uppercase text-black self-start"
              style={{ fontFamily: FONT }}
            >
              Descubrir más
            </Link>
          </motion.div>
        </motion.div>

      </div>
    </section>
  )
}
