"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getImageProps } from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"

interface HeroSlideView {
  id: string | number
  title: string
  subtitle: string
  description: string
  cta: string
  ctaLink: string
  image: string
  mobileImage?: string
  imageAlt?: string
  focalPoint?: string
  mobileFocalPoint?: string
  textPosition?: 'left' | 'center' | 'right'
  overlayOpacity?: number
  secondaryCtaText?: string
  secondaryCtaHref?: string
}

const STATIC_SLIDES: HeroSlideView[] = [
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

const isVideo = (src?: string) => Boolean(src && /\.(mp4|webm)(\?|$)/i.test(src))

/**
 * Art-directed hero image: phones get their own crop (or the desktop one framed on its
 * focal point) through <picture>, so only the right file is downloaded.
 */
function HeroPicture({ slide, priority }: { slide: HeroSlideView; priority: boolean }) {
  const common = { alt: slide.imageAlt ?? "", fill: true, sizes: "100vw", priority }
  const { props: { srcSet: desktopSet, style, ...img } } = getImageProps({ ...common, src: slide.image })
  const mobileSrc = slide.mobileImage && !isVideo(slide.mobileImage) ? slide.mobileImage : null
  const mobileSet = mobileSrc ? getImageProps({ ...common, src: mobileSrc }).props.srcSet : null
  const focal = slide.focalPoint || "50% 50%"
  return (
    <picture>
      {mobileSet && <source media="(max-width: 767px)" srcSet={mobileSet} />}
      <source media="(min-width: 768px)" srcSet={desktopSet} />
      <img
        {...img}
        srcSet={desktopSet}
        style={{ ...style, ["--focal" as string]: focal, ["--focal-m" as string]: slide.mobileFocalPoint || focal }}
        className="w-full h-full object-cover object-[var(--focal-m)] md:object-[var(--focal)]"
      />
    </picture>
  )
}

// Word-by-word reveal for the hero title
function HeroTitle({ text, slideKey }: { text: string; slideKey: number }) {
  const lines = text.split("\n")
  return (
    <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif text-white mb-6 leading-[1.1] tracking-normal font-light">
      {/* Screen readers get the sentence; the word-by-word animation is decorative */}
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, lineIdx) => (
        <span key={`${slideKey}-${lineIdx}`} className="block" aria-hidden="true">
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
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  const { config: studioConfig } = useStudioConfig()
  const heroConfig = studioConfig.hero

  // Single source of truth: Experience Studio → Hero. Static slides only when Studio has none.
  const slides: HeroSlideView[] = (heroConfig?.slides && heroConfig.slides.length > 0)
    ? heroConfig.slides.map(s => ({
        id: s.id,
        title: s.title,
        subtitle: s.subtitle || '',
        description: '',
        cta: s.ctaText,
        ctaLink: s.ctaHref,
        image: s.image,
        mobileImage: s.mobileImage,
        imageAlt: s.imageAlt,
        focalPoint: s.focalPoint,
        mobileFocalPoint: s.mobileFocalPoint,
        textPosition: s.textPosition || 'left',
        overlayOpacity: s.overlayOpacity ?? 0.35,
        secondaryCtaText: s.secondaryCtaText,
        secondaryCtaHref: s.secondaryCtaHref,
      }))
    : STATIC_SLIDES

  // WCAG 2.2.2: moving content has a pause control, and reduced motion starts paused
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const isMobile = useMediaQuery("(max-width: 767px)")
  const [userPaused, setUserPaused] = useState<boolean | null>(null)
  const paused = userPaused ?? Boolean(reducedMotion)
  const videoRef = useRef<HTMLVideoElement>(null)

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  useEffect(() => {
    if (paused || !isAutoPlaying || !heroConfig.autoplay) return
    const delay = heroConfig.autoplayDelay || 8500
    const interval = setInterval(nextSlide, delay)
    return () => clearInterval(interval)
  }, [paused, isAutoPlaying, nextSlide, heroConfig.autoplay, heroConfig.autoplayDelay])

  const slide = slides[currentSlide] || slides[0] || STATIC_SLIDES[0]
  const overlayOpacityVal = slide.overlayOpacity ?? 0.35
  // Phones play the mobile video when there is one; decided after mount to avoid downloading both
  const videoSrc = isMobile && isVideo(slide.mobileImage) ? slide.mobileImage! : slide.image
  const showVideo = isVideo(slide.image) || (isMobile && isVideo(slide.mobileImage))

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (paused) v.pause()
    else void v.play().catch(() => null)
  }, [paused, currentSlide, videoSrc])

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
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 1.15 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: (heroConfig.transitionDuration || 800) / 1000, ease: [0.4, 0, 0.2, 1] },
                scale: { duration: 12, ease: "linear" },
              }}
              className="w-full h-full relative"
            >
              {showVideo ? (
                isMobile !== null && (
                  <video
                    ref={videoRef}
                    key={videoSrc}
                    src={videoSrc}
                    autoPlay={!paused}
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                    style={{ ["--focal" as string]: slide.focalPoint || "50% 50%", ["--focal-m" as string]: slide.mobileFocalPoint || slide.focalPoint || "50% 50%" }}
                    className="w-full h-full object-cover object-[var(--focal-m)] md:object-[var(--focal)]"
                  />
                )
              ) : (
                <HeroPicture slide={slide} priority={currentSlide === 0} />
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
                  <Button asChild className="bg-white text-black border border-white hover:bg-transparent hover:text-white px-8 py-3.5 sm:px-10 sm:py-5 w-fit rounded-none text-base sm:text-lg tracking-normal normal-case font-bold transition-all duration-700 shadow-none">
                    <Link href={slide.ctaLink}>{slide.cta}</Link>
                  </Button>
                </MagneticButton>

                {slide.secondaryCtaText && slide.secondaryCtaHref && (
                  <MagneticButton strength={0.15}>
                    <Button asChild className="bg-transparent text-white border border-white hover:bg-white hover:text-black px-8 py-3.5 sm:px-10 sm:py-5 w-fit rounded-none text-base sm:text-lg tracking-normal normal-case font-bold transition-all duration-700 shadow-none">
                      <Link href={slide.secondaryCtaHref}>{slide.secondaryCtaText}</Link>
                    </Button>
                  </MagneticButton>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* --- NAVIGATION OVERLAYS --- */}
        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center items-center gap-1">
          {slides.length > 1 && slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              aria-current={currentSlide === index ? "true" : undefined}
              aria-label={`Ver diapositiva ${index + 1} de ${slides.length}`}
              className="w-6 h-6 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <span
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  currentSlide === index ? "bg-white scale-125" : "bg-white/50 hover:bg-white/80"
                )}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUserPaused(!paused)}
            aria-label={paused ? "Reanudar presentación" : "Pausar presentación"}
            className="ml-2 w-6 h-6 flex items-center justify-center rounded-full text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            {paused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3 fill-current" />}
          </button>
        </div>

        {/* Left Side Arrow */}
        <button
          onClick={prevSlide}
          className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded hidden md:block"
          aria-label="Diapositiva anterior"
        >
          <ChevronLeft className="w-10 h-10 lg:w-14 lg:h-14 stroke-1" />
        </button>

        {/* Right Side Arrow */}
        <button
          onClick={nextSlide}
          className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded hidden md:block"
          aria-label="Diapositiva siguiente"
        >
          <ChevronRight className="w-10 h-10 lg:w-14 lg:h-14 stroke-1" />
        </button>
      </section>
    </>
  )
}
