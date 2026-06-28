"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"

export function Promotions() {
  return (
    <section id="promociones" className="py-16 md:py-24 bg-white relative overflow-hidden border-t border-black/5">
      <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-0 items-stretch border border-black/5 shadow-xs max-w-5xl mx-auto">
          
          {/* Left Side: Text Panel */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-white p-8 md:p-16 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8"
          >
            <span className="text-[9px] font-medium tracking-[0.3em] uppercase text-black/50">COLECCIÓN ESTELAR</span>
            <h3 className="font-serif text-3xl md:text-4xl font-normal text-black tracking-wide leading-snug">
              La colección Octagon
            </h3>
            <p className="text-xs md:text-sm text-black/70 font-light leading-relaxed tracking-wide">
              Tallada buscando maximizar el brillo, la colección Octagon de Nezus destaca por su característica geometría octogonal. Una elegancia sin límites, un brillo excepcional y un lujo atemporal que redefinen el magnetismo de la bisutería fina.
            </p>
            <div className="flex flex-col gap-4 mt-4">
              <Link
                href="/tienda"
                className="inline-flex items-center text-black text-xs font-semibold uppercase tracking-[0.15em] border-b border-black pb-1 hover:opacity-75 transition-all w-fit"
              >
                Comprar Colección Estelar
              </Link>
              <Link
                href="/tienda"
                className="inline-flex items-center text-black text-xs font-semibold uppercase tracking-[0.15em] border-b border-black pb-1 hover:opacity-75 transition-all w-fit"
              >
                Descubre la talla octogonal
              </Link>
            </div>
          </motion.div>

          {/* Right Side: Large Luxury Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative min-h-[350px] lg:min-h-[500px] bg-[#EAEAEA]"
          >
            <Image
              src="https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg"
              alt="Colección Octagon"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-[2s] hover:scale-103"
            />
          </motion.div>

        </div>
      </div>
    </section>
  )
}
