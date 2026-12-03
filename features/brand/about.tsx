"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"

export function About({ title, subtitle }: { title?: string; subtitle?: string }) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const imageContainerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)

  const { config: studioConfig } = useStudioConfig()
  const motionConfig = studioConfig.motion

  useGSAP(
    () => {
      if (!imageContainerRef.current || !imageRef.current) return

      if (!motionConfig.enabled) {
        gsap.set(imageContainerRef.current, { clipPath: "inset(0% 0% 0% 0%)" })
        return
      }

      // Reveal animation: clipPath vertical mask sweep (like raising a veil)
      gsap.fromTo(
        imageContainerRef.current,
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: motionConfig.defaultDuration * 1.5,
          ease: motionConfig.defaultEase === 'luxury' ? "power3.out" : "power2.out",
          scrollTrigger: motionConfig.scrollTrigger ? {
            trigger: imageContainerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          } : undefined,
        }
      )

      // Subtle parallax effect on scroll
      gsap.fromTo(
        imageRef.current,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: motionConfig.scrollTrigger ? {
            trigger: imageContainerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          } : undefined,
        }
      )
    },
    { dependencies: [motionConfig], scope: sectionRef }
  )

  return (
    <section id="nosotros" ref={sectionRef} className="pt-8 md:pt-12 lg:pt-16 pb-0 bg-white relative overflow-hidden border-t border-black/5">
      <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-7xl">

        {/* Title Block */}
        <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12 space-y-3">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[10px] font-medium tracking-[0.4em] uppercase text-black/50 block"
          >
            {subtitle || "Nuestra Filosofía"}
          </motion.span>

          <AnimatedTitle
            text={title || "Maestros del Brillo desde 2024"}
            theme="light"
            className="text-3xl md:text-4xl lg:text-5xl font-normal text-black tracking-wide leading-tight text-center"
            duration={1.1}
            stagger={0.03}
            ease="power3.out"
          />

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-sm md:text-base text-black/60 font-light leading-relaxed max-w-2xl mx-auto tracking-wide"
          >
            Desde nuestra fundación, nos impulsa la pasión por el diseño y la maestría artesanal, convirtiendo la bisutería fina en piezas memorables cargadas de luz y elegancia.
          </motion.p>
        </div>
      </div>

      {/* Split Grid - Full Width */}
      <div className="grid lg:grid-cols-2 gap-0 items-stretch w-full border-t border-black/5 shadow-xs min-h-137.5 lg:min-h-205">

        {/* Left Column: Tall Campaign Image */}
        <div
          ref={imageContainerRef}
          className="relative min-h-137.5 lg:min-h-205 bg-[#EAEAEA] overflow-hidden"
          style={{ clipPath: "inset(0% 0% 100% 0%)" }}
        >
          <div ref={imageRef} className="absolute inset-[-10%] w-[120%] h-[120%]">
            <Image
              src="https://res.cloudinary.com/dn36m0jer/image/upload/v1771386096/nezus/products/img-20251121-wa0240.jpg"
              alt="Nezus Campaign Showcase"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right Column: Beige/Cream Panel */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="bg-[#FAFAFA] p-10 md:p-20 lg:p-24 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8 min-h-137.5 lg:min-h-205"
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
