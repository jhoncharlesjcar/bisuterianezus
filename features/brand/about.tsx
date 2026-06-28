"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"

export function About() {
  return (
    <section id="nosotros" className="py-16 md:py-24 lg:py-28 bg-white relative overflow-hidden border-t border-black/5">
      <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-7xl">
        
        {/* Title Block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto mb-16 md:mb-24 space-y-6"
        >
          <span className="text-[10px] font-medium tracking-[0.4em] uppercase text-black/50">Nuestra Filosofía</span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-normal text-black tracking-wide leading-tight">
            Maestros del Brillo desde 2024
          </h2>
          <p className="text-sm md:text-base text-black/60 font-light leading-relaxed max-w-2xl mx-auto tracking-wide">
            Desde nuestra fundación, nos impulsa la pasión por el diseño y la maestría artesanal, convirtiendo la bisutería fina en piezas memorables cargadas de luz y elegancia.
          </p>
        </motion.div>

        {/* Split Grid */}
        <div className="grid lg:grid-cols-2 gap-0 items-stretch max-w-5xl mx-auto border border-black/5 shadow-xs">
          
          {/* Left Column: Tall Campaign Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative min-h-[350px] lg:min-h-[500px] bg-[#EAEAEA]"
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
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-[#F9F6F0] p-8 md:p-16 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8"
          >
            <span className="text-[9px] font-medium tracking-[0.3em] uppercase text-black/50">Curaduría Exclusiva</span>
            <h3 className="font-serif text-2xl md:text-3xl lg:text-4xl font-normal text-black tracking-wide leading-snug">
              Brillo casual
            </h3>
            <p className="text-xs md:text-sm text-black/70 font-light leading-relaxed tracking-wide">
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

      </div>
    </section>
  )
}
