"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"

const STATIC_SLIDES = [
  {
    id: 1,
    title: "Hasta el -40% en\nestilos seleccionados*",
    subtitle: "Rebajas de Temporada",
    description: "Nuestra selección más fina de collares, aretes y pulseras con acabados exquisitos, ahora a un precio especial por tiempo limitado.",
    cta: "Comprar ahora",
    ctaLink: "/tienda",
    image: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803952/nezus/videos/Generate_a_video_202602212203.mp4",
  },
  {
    id: 2,
    title: "Siente el resplandor de la luz",
    subtitle: "Siente el resplandor de la luz",
    description: "Descubre nuestra colección de temporada diseñada para capturar e irradiar cada destello del verano con colores y formas vibrantes.",
    cta: "Comprar ahora",
    ctaLink: "/tienda",
    image: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803957/nezus/videos/Generate_a_video_202602212221.mp4",
  },
  {
    id: 3,
    title: "Tradición y Diseño\nNezus Colección",
    subtitle: "Tradición y Diseño",
    description: "Desde nuestra fundación, la pasión por el diseño y la maestría en el tallado y selección de cristales nos definen. Creaciones atemporales.",
    cta: "Explorar Colección",
    ctaLink: "/tienda",
    image: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803955/nezus/videos/Generate_a_video_202602212208.mp4",
  },
]

// Word-by-word reveal for the hero title
function HeroTitle({ text, slideKey }: { text: string; slideKey: number }) {
  const lines = text.split("\n")
  return (
    <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif text-white mb-6 leading-[1.1] tracking-normal font-light">
      {lines.map((line, lineIdx) => (
        <span key={`${slideKey}-${lineIdx}`} className="block">
          {line.split(" ").map((word, wordIdx) => (
            <span key={wordIdx} className="overflow-hidden inline-block mr-[0.25em]">
              <motion.span
                className="inline-block"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{
                  duration: 1.1,
                  delay: 0.25 + (lineIdx * 2 + wordIdx) * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}


export function Hero() {
  const [apiSlides, setApiSlides] = useState<any[]>([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  const { config: studioConfig } = useStudioConfig()
  const heroConfig = studioConfig.hero

  // Dynamically compute the active slides: use database banners if defined, otherwise Studio/static config
  const slides = (apiSlides && apiSlides.length > 0)
    ? apiSlides
    : (heroConfig?.slides && heroConfig.slides.length > 0)
      ? heroConfig.slides.map(s => ({
          id: s.id,
          title: s.title,
          subtitle: s.subtitle || '',
          description: '',
          cta: s.ctaText,
          ctaLink: s.ctaHref,
          image: s.image,
          textPosition: s.textPosition || 'left',
          overlayOpacity: s.overlayOpacity ?? 0.35,
          secondaryCtaText: s.secondaryCtaText,
          secondaryCtaHref: s.secondaryCtaHref,
        }))
      : STATIC_SLIDES

  useEffect(() => {
    async function loadBanners() {
      try {
        const res = await fetch("/api/admin/banners")
        const data = await res.json()
        if (data.banners && data.banners.length > 0) {
          const dynamicSlides = data.banners.map((b: any) => ({
            id: b.id,
            title: b.title || "Nezus Bisutería",
            subtitle: b.subtitle || "Colección Exclusiva",
            description: "",
            cta: b.button_text || "Ver Colección",
            ctaLink: b.button_link || "/tienda",
            image: b.image_url,
            textPosition: 'left',
            overlayOpacity: 0.35,
          }))
          setApiSlides(dynamicSlides)
        } else {
          setApiSlides([])
        }
      } catch (error) {
        console.error("Error loading banners, using static:", error)
        setApiSlides([])
      }
    }
    loadBanners()
  }, [])

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  useEffect(() => {
    if (!isAutoPlaying || !heroConfig.autoplay) return
    const delay = heroConfig.autoplayDelay || 8500
    const interval = setInterval(nextSlide, delay)
    return () => clearInterval(interval)
  }, [isAutoPlaying, nextSlide, heroConfig.autoplay, heroConfig.autoplayDelay])

  const slide = slides[currentSlide] || slides[0] || STATIC_SLIDES[0]
  const overlayOpacityVal = slide.overlayOpacity ?? 0.35

  // Alignment classes for textPosition
  const textPositionClass = cn(
    slide.textPosition === 'center' && "max-w-2xl text-center mx-auto items-center justify-center",
    slide.textPosition === 'right' && "max-w-2xl text-right ml-auto items-end justify-end md:text-right",
    (slide.textPosition === 'left' || !slide.textPosition) && "max-w-2xl text-left mr-auto items-start justify-start md:text-left"
  )

  const containerAlignClass = cn(
    slide.textPosition === 'center' && "items-center justify-center",
    slide.textPosition === 'right' && "items-end justify-end",
    (slide.textPosition === 'left' || !slide.textPosition) && "items-start justify-start"
  )

  return (
    <>
      <section
        id="inicio"
        className="relative w-full overflow-hidden flex items-center bg-black"
        style={{
          height: heroConfig.height === '100vh' ? '100dvh' : (heroConfig.height || '100dvh'),
          minHeight: heroConfig.height || '600px'
        }}
        onMouseEnter={() => setIsAutoPlaying(false)}
        onMouseLeave={() => setIsAutoPlaying(true)}
      >
        {/* --- BACKGROUND MEDIA WITH KEN BURNS --- */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, scale: 1.15 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: (heroConfig.transitionDuration || 800) / 1000, ease: [0.4, 0, 0.2, 1] },
                scale: { duration: 12, ease: "linear" },
              }}
              className="w-full h-full relative"
            >
              {slide.image.endsWith(".mp4") ? (
                <video
                  src={slide.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={slide.image}
                  className="w-full h-full object-cover"
                  alt={slide.title || "Imagen Nezus"}
                  fill
                  priority={currentSlide === 0}
                  sizes="100vw"
                />
              )}
              {/* Dynamic Gradient Overlay */}
              <div 
                className="absolute inset-0 bg-black transition-opacity duration-500" 
                style={{ opacity: overlayOpacityVal }}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* --- FOREGROUND CONTENT (TEXT) --- */}
        <div className="relative z-10 container mx-auto px-4 lg:px-12 h-full flex flex-col justify-end pb-[8vh] md:pb-[12vh]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={textPositionClass}
            >
              <HeroTitle text={slide.title} slideKey={currentSlide} />



              <motion.div
                className={cn("flex flex-col sm:flex-row gap-6 items-center w-full", containerAlignClass)}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <MagneticButton strength={0.15}>
                  <Link href={slide.ctaLink} className="block w-fit">
                    <Button className="bg-white text-black border border-white hover:bg-transparent hover:text-white px-8 py-3.5 sm:px-10 sm:py-5 w-fit rounded-none text-base sm:text-lg tracking-normal normal-case font-bold transition-all duration-700 shadow-none">
                      {slide.cta}
                    </Button>
                  </Link>
                </MagneticButton>

                {slide.secondaryCtaText && slide.secondaryCtaHref && (
                  <MagneticButton strength={0.15}>
                    <Link href={slide.secondaryCtaHref} className="block w-fit">
                      <Button className="bg-transparent text-white border border-white hover:bg-white hover:text-black px-8 py-3.5 sm:px-10 sm:py-5 w-fit rounded-none text-base sm:text-lg tracking-normal normal-case font-bold transition-all duration-700 shadow-none">
                        {slide.secondaryCtaText}
                      </Button>
                    </Link>
                  </MagneticButton>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* --- NAVIGATION OVERLAYS --- */}
        {/* Dots Indicator */}
        <div
          className="absolute bottom-8 left-0 right-0 z-20 flex justify-center gap-2.5"
          role="tablist"
        >
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              role="tab"
              aria-selected={currentSlide === index}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300 focus:outline-none",
                currentSlide === index
                  ? "bg-white scale-125"
                  : "bg-white/40 hover:bg-white/70"
              )}
              aria-label={`Ir al slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Left Side Arrow */}
        <button
          onClick={prevSlide}
          className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 text-white/60 hover:text-white transition-colors focus:outline-none hidden md:block"
          aria-label="Anterior slide"
        >
          <ChevronLeft className="w-10 h-10 lg:w-14 lg:h-14 stroke-1" />
        </button>

        {/* Right Side Arrow */}
        <button
          onClick={nextSlide}
          className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 text-white/60 hover:text-white transition-colors focus:outline-none hidden md:block"
          aria-label="Siguiente slide"
        >
          <ChevronRight className="w-10 h-10 lg:w-14 lg:h-14 stroke-1" />
        </button>
      </section>
    </>
  )
}
