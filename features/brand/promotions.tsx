"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"

export function Promotions() {
  return (
    <section id="promociones" className="py-0 bg-white relative overflow-hidden">
      <div className="grid lg:grid-cols-2 gap-0 items-stretch w-full border-t border-b border-black/5">
        
        {/* Left Side: Large Luxury Image (swapped to alternate with Lookbook index 2) */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-[420px] lg:min-h-[600px] bg-[#EAEAEA] lg:order-1"
        >
          <Image
            src="https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg"
            alt="Colección Octagon"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-[2s] hover:scale-103"
          />
        </motion.div>

        {/* Right Side: Text Panel (swapped to alternate with Lookbook index 2) */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="bg-white p-8 md:p-16 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8 lg:order-2"
        >
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/60" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>COLECCIÓN ESTELAR</span>
          <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-black tracking-wide leading-snug" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>
            La colección Octagon
          </h3>
          <p className="text-sm md:text-base text-black/80 font-bold leading-relaxed tracking-wide" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>
            Tallada buscando maximizar el brillo, la colección Octagon de Nezus destaca por su característica geometría octogonal. Una elegancia sin límites, un brillo excepcional y un lujo atemporal que redefinen el magnetismo de la bisutería fina.
          </p>
          <div className="flex flex-col gap-4 mt-4">
            <Link
              href="/tienda"
              className="underline underline-offset-4 hover:opacity-75 transition-all text-xs font-bold tracking-[0.15em] uppercase text-black self-start"
              style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
            >
              Comprar Colección Estelar
            </Link>
            <Link
              href="/tienda"
              className="underline underline-offset-4 hover:opacity-75 transition-all text-xs font-bold tracking-[0.15em] uppercase text-black self-start"
              style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
            >
              Descubre la talla octogonal
            </Link>
          </div>
        </motion.div>

      </div>
    </section>
  )
}
