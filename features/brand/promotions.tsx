"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Clock } from "lucide-react"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"
import { AnimatedTitle } from "@/components/ui/animated-title"

interface PromoItem {
  id: string
  title: string
  subtitle: string
  description: string
  link: string
  image_url: string
  countdown_date?: string
  show_countdown?: boolean
}

const DEFAULT_PROMOTIONS: PromoItem[] = [
  {
    id: "main",
    title: "20% en Colección Estelar",
    subtitle: "Cortesía de Temporada",
    description: "Eleva tu magnetismo. Descuento aplicable directamente en las piezas exclusivas de la colección.",
    link: "/tienda?category=coleccion-estelar",
    image_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg",
    countdown_date: "2026-06-30T23:59:59-05:00",
    show_countdown: true
  },
  {
    id: "promo2",
    title: "Envío Gratuito",
    subtitle: "Cortesía de Nezus",
    description: "En seleccion de piezas sobre S/100",
    link: "/tienda?category=elegancia-nocturna",
    image_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386111/nezus/products/img-20251121-wa0252.jpg",
    show_countdown: false
  },
  {
    id: "promo3",
    title: "Edición Limitada",
    subtitle: "Colecciones Efímeras",
    description: "Curaduría de accesorios exclusivos",
    link: "/tienda?category=edicion-limitada",
    image_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386092/nezus/products/christmas-tree-earrings-1.jpg",
    show_countdown: false
  }
]

function Countdown({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null)

  useEffect(() => {
    const target = new Date(targetDate).getTime()

    const updateTimer = () => {
      const now = new Date().getTime()
      const difference = target - now

      if (difference <= 0) {
        setTimeLeft(null)
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds })
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [targetDate])

  if (!timeLeft) return null

  return (
    <div className="flex items-center gap-4 text-white select-none">
      <div className="flex flex-col items-center">
        <span className="text-2xl md:text-3xl font-serif font-light">{String(timeLeft.days).padStart(2, '0')}</span>
        <span className="text-[8px] uppercase tracking-widest text-white/50 mt-1">Días</span>
      </div>
      <span className="text-white/30 text-2xl font-light translate-y-[-4px]">:</span>
      <div className="flex flex-col items-center">
        <span className="text-2xl md:text-3xl font-serif font-light">{String(timeLeft.hours).padStart(2, '0')}</span>
        <span className="text-[8px] uppercase tracking-widest text-white/50 mt-1">Horas</span>
      </div>
      <span className="text-white/30 text-2xl font-light translate-y-[-4px]">:</span>
      <div className="flex flex-col items-center">
        <span className="text-2xl md:text-3xl font-serif font-light">{String(timeLeft.minutes).padStart(2, '0')}</span>
        <span className="text-[8px] uppercase tracking-widest text-white/50 mt-1">Min</span>
      </div>
      <span className="text-white/30 text-2xl font-light translate-y-[-4px]">:</span>
      <div className="flex flex-col items-center">
        <span className="text-2xl md:text-3xl font-serif font-light">{String(timeLeft.seconds).padStart(2, '0')}</span>
        <span className="text-[8px] uppercase tracking-widest text-white/50 mt-1">Seg</span>
      </div>
    </div>
  )
}

export function Promotions() {
  const [promotions, setPromotions] = useState<PromoItem[]>(DEFAULT_PROMOTIONS)
  const [loading, setLoading] = useState(true)

  const { config: studioConfig } = useStudioConfig()

  useEffect(() => {
    async function loadPromotions() {
      try {
        const res = await fetch("/api/admin/promotions")
        if (res.ok) {
          const data = await res.json()
          if (data.promotions && data.promotions.length === 3) {
            setPromotions(data.promotions)
          }
        }
      } catch (error) {
        console.error("Error loading promotions, using defaults:", error)
      } finally {
        setLoading(false)
      }
    }
    loadPromotions()
  }, [])

  const activePromotions = (studioConfig?.promotions?.promotions && studioConfig.promotions.promotions.length === 3)
    ? studioConfig.promotions.promotions
    : promotions

  const mainPromo = activePromotions[0] || DEFAULT_PROMOTIONS[0]
  const promo2 = activePromotions[1] || DEFAULT_PROMOTIONS[1]
  const promo3 = activePromotions[2] || DEFAULT_PROMOTIONS[2]

  return (
    <section id="promociones" className="py-20 lg:py-28 bg-[#faf8f5] relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-8 lg:px-16 max-w-[1400px]">
        <div className="text-center mb-16 space-y-4">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/40 block"
          >
            OFERTAS EXCLUSIVAS
          </motion.span>
          
          <AnimatedTitle
            text="Atenciones de Temporada"
            theme="light"
            className="text-3xl md:text-4xl lg:text-5xl font-serif font-light text-black tracking-tight text-center"
            duration={1.1}
            stagger={0.03}
            ease="power3.out"
          />
          
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-sm text-black/50 font-light max-w-xl mx-auto"
          >
            Descubre piezas excepcionales con atenciones exclusivas, disponibles por tiempo limitado.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Main Promotion (Left - Large) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-8 group relative overflow-hidden h-[500px] md:h-[600px] bg-white border border-black/5"
          >
            <Link href={mainPromo.link} className="block h-full relative">
              <Image
                src={mainPromo.image_url}
                alt={mainPromo.title}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-[2s] ease-out group-hover:scale-103"
              />
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/90 via-black/40 to-transparent" />
              
              <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-10 space-y-6">
                {/* Countdown */}
                {mainPromo.show_countdown && mainPromo.countdown_date && (
                  <div className="p-5 bg-black/35 backdrop-blur-md border border-white/10 w-fit">
                    <div className="flex items-center gap-2 mb-3 text-white/70">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-[9px] font-bold uppercase tracking-widest">Tiempo Restante</span>
                    </div>
                    <Countdown targetDate={mainPromo.countdown_date} />
                  </div>
                )}

                <div className="space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D4AF37] block">
                    {mainPromo.subtitle}
                  </span>
                  <h3 className="font-serif text-3xl md:text-4xl lg:text-5xl font-light text-white leading-tight">
                    {mainPromo.title}
                  </h3>
                  <p className="text-white/80 text-sm md:text-base font-light max-w-xl">
                    {mainPromo.description}
                  </p>
                  <div className="mt-8 flex justify-center bg-white text-black hover:bg-black hover:text-white hover:border-black uppercase tracking-[0.2em] text-[10px] font-semibold transition-all duration-500 h-12 px-8 items-center w-fit group/btn cursor-pointer">
                    Explorar ahora
                    <ArrowRight className="ml-3 h-4 w-4 transition-transform group-hover/btn:translate-x-1" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Smaller Promotions (Right - Stacked) */}
          <div className="lg:col-span-4 flex flex-col gap-6 lg:gap-8">
            {/* Promo 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="group relative overflow-hidden h-[240px] md:h-[285px] bg-white border border-black/5 w-full lg:flex-1"
            >
              <Link href={promo2.link} className="block h-full relative">
                <Image
                  src={promo2.image_url}
                  alt={promo2.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-[2s] ease-out group-hover:scale-103"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-500" />
                
                <div className="absolute inset-0 p-6 flex flex-col justify-end z-10 text-white space-y-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                    {promo2.subtitle}
                  </span>
                  <h4 className="font-serif text-2xl lg:text-3xl font-light leading-snug">
                    {promo2.title}
                  </h4>
                  <p className="text-white/80 text-xs font-light leading-relaxed">
                    {promo2.description}
                  </p>
                </div>
              </Link>
            </motion.div>

            {/* Promo 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="group relative overflow-hidden h-[240px] md:h-[285px] bg-white border border-black/5 w-full lg:flex-1"
            >
              <Link href={promo3.link} className="block h-full relative">
                <Image
                  src={promo3.image_url}
                  alt={promo3.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-[2s] ease-out group-hover:scale-103"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-500" />
                
                <div className="absolute inset-0 p-6 flex flex-col justify-end z-10 text-white space-y-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                    {promo3.subtitle}
                  </span>
                  <h4 className="font-serif text-2xl lg:text-3xl font-light leading-snug">
                    {promo3.title}
                  </h4>
                  <p className="text-white/80 text-xs font-light leading-relaxed">
                    {promo3.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
