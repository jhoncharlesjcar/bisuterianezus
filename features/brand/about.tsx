"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"

export function About({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <section id="nosotros" className="pt-8 md:pt-12 lg:pt-16 pb-0 bg-white relative overflow-hidden border-t border-black/5">
      <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-7xl">

        {/* Title Block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto mb-8 md:mb-12 space-y-3"
        >
          <span className="text-[10px] font-medium tracking-[0.4em] uppercase text-black/50">
            {subtitle || "Nuestra Filosofía"}
          </span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-normal text-black tracking-wide leading-tight">
            {title || "Maestros del Brillo desde 2024"}
          </h2>
          <p className="text-sm md:text-base text-black/60 font-light leading-relaxed max-w-2xl mx-auto tracking-wide">
            Desde nuestra fundación, nos impulsa la pasión por el diseño y la maestría artesanal, convirtiendo la bisutería fina en piezas memorables cargadas de luz y elegancia.
          </p>
        </motion.div>
      </div>

      {/* Split Grid - Full Width */}
      <div className="grid lg:grid-cols-2 gap-0 items-stretch w-full border-t border-black/5 shadow-xs">

        {/* Left Column: Tall Campaign Image */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-[420px] lg:min-h-[600px] bg-[#EAEAEA]"
        >
          <Image
            src="https://res.cloudinary.com/dn36m0jer/image/upload/v1771386096/nezus/products/img-20251121-wa0240.jpg"
            alt="Nezus Campaign Showcase"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-[2s] hover:scale-103"
          />
        </motion.div>

        {/* Right Column: Beige/Cream Panel */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="bg-[#F9F6F0] p-8 md:p-16 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8"
        >
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/60" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>Curaduría Exclusiva</span>
          <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-black tracking-wide leading-snug" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>
            Brillo casual
          </h3>
          <p className="text-sm md:text-base text-black/80 font-bold leading-relaxed tracking-wide" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>
            Nuestras piezas redefinen la sofisticación diaria. Con un tallado meticuloso y una selección rigurosa de gemas y cristales, cada accesorio está diseñado para jugar con la luz de forma mágica, realzando tu magnetismo en cualquier ocasión.
          </p>
          <Link
            href="/tienda"
            className="inline-flex items-center gap-2 text-black text-xs font-semibold uppercase tracking-[0.15em] border-b border-black pb-1 hover:opacity-75 transition-all mt-4"
          >
            Descubre la colección
          </Link>
        </motion.div>

      </div>
    </section>
  )
}
