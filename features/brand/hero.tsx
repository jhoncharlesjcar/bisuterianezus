"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getImageProps } from "next/image"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"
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
    title: "El arte de\nllevar la luz",
    subtitle: "Colección Nezus",
    description: "Explora aretes, collares y pulseras de la colección Nezus.",
    cta: "Explorar la colección",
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
  const paused = userPaused ?? (reducedMotion !== false)
  const [focusInside, setFocusInside] = useState(false)
  const mediaRef = useRef<HTMLDivElement>(null)
  const [settled, setSettled] = useState(0)
  const [ready, setReady] = useState<number | null>(null)

  const selectSlide = useCallback((index: number) => {
    if (index === currentSlide) return
    setReady(null)
    setCurrentSlide(index)
  }, [currentSlide])

  const nextSlide = useCallback(() => {
    selectSlide((currentSlide + 1) % slides.length)
  }, [currentSlide, selectSlide, slides.length])

  const prevSlide = useCallback(() => {
    selectSlide((currentSlide - 1 + slides.length) % slides.length)
  }, [currentSlide, selectSlide, slides.length])

  useEffect(() => {
    if (paused || focusInside || !isAutoPlaying || !heroConfig.autoplay || slides.length < 2) return
    const timer = setTimeout(nextSlide, heroConfig.autoplayDelay || 8500)
    return () => clearTimeout(timer)
  }, [paused, focusInside, isAutoPlaying, nextSlide, currentSlide, slides.length, heroConfig.autoplay, heroConfig.autoplayDelay])

  const slide = slides[currentSlide] ?? slides[0]
  const fadeMs = reducedMotion ? 0 : (heroConfig.transitionDuration ?? 800)
  const changing = settled !== currentSlide && Boolean(slides[settled] && slides[currentSlide])

  // Retain the last complete frame until the incoming media has loaded and faded in.
  useEffect(() => {
    if (!changing || ready !== currentSlide) return
    const timer = setTimeout(() => setSettled(currentSlide), fadeMs)
    return () => clearTimeout(timer)
  }, [changing, currentSlide, ready, fadeMs])

  useEffect(() => {
    mediaRef.current?.querySelectorAll("video").forEach(video => {
      if (paused) video.pause()
      else void video.play().catch(() => null)
    })
  }, [paused, currentSlide, isMobile])

  // The mobile campaign sits above the controls. Keep the Studio alignment on larger screens.
  const subtitle = slide.subtitle.trim()
  const showSubtitle = subtitle && !slide.title.replace(/\s+/g, " ").toLowerCase().includes(subtitle.toLowerCase())
  const alignment = slide.textPosition || "left"
  const defaultHeight = !heroConfig.height || /^(100vh|100dvh)$/.test(heroConfig.height)

  return (
    <>
      <section
        id="inicio"
        className="relative w-full overflow-hidden flex items-center bg-black min-h-[calc(415px+var(--cookie-height,0px))] lg:min-h-[calc(550px+var(--cookie-height,0px))]"
        style={{
          height: defaultHeight ? 'calc(100svh - 105px)' : heroConfig.height,
        }}
        onPointerEnter={event => { if (event.pointerType === "mouse") setIsAutoPlaying(false) }}
        onPointerLeave={() => setIsAutoPlaying(true)}
        onFocus={event => setFocusInside(event.target.matches(":focus-visible"))}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false) }}
      >
        <div ref={mediaRef} className="absolute inset-0 z-0">
          {(changing ? [settled, currentSlide] : [currentSlide]).map(index => {
            const item = slides[index] ?? slides[0]
            const src = isMobile && isVideo(item.mobileImage) ? item.mobileImage! : item.image
            const incoming = changing && index === currentSlide
            const markReady = () => { if (incoming) setReady(index) }
            return (
              <div key={item.id} aria-hidden={index !== currentSlide}
                className="absolute inset-0 transition-opacity ease-in-out"
                style={{ opacity: incoming && ready !== index ? 0 : 1, transitionDuration: incoming ? `${fadeMs}ms` : "0ms" }}
                onLoadCapture={markReady} onLoadedDataCapture={markReady}
                onErrorCapture={() => { if (incoming) selectSlide(settled) }}
              >
                {isVideo(src) ? (
                  (isMobile !== null || !item.mobileImage) && (
                    <video
                      key={src}
                      src={src}
                      poster={index === 0 && src.startsWith("https://res.cloudinary.com/") && src.includes("/video/upload/") && !src.includes("?")
                        ? src.replace(/\.(mp4|webm)$/i, ".jpg")
                        : undefined}
                      autoPlay={!paused}
                      preload="auto"
                      muted
                      loop
                      playsInline
                      aria-hidden="true"
                      style={{ ["--focal" as string]: item.focalPoint || "50% 50%", ["--focal-m" as string]: item.mobileFocalPoint || item.focalPoint || "50% 50%" }}
                      className="w-full h-full object-cover object-[var(--focal-m)] md:object-[var(--focal)]"
                    />
                  )
                ) : (
                  <HeroPicture slide={item} priority={index === 0} />
                )}
                <div className="absolute inset-0 bg-black" style={{ opacity: item.overlayOpacity ?? 0.35 }} />
              </div>
            )
          })}
        </div>


        <div className="hero-content relative z-10 w-full max-w-[1920px] mx-auto h-full flex flex-col">
          <div
            key={slide.id}
            className={cn(
              "w-full text-center md:max-w-[40vw] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-100",
              alignment === "center" && "mx-auto",
              alignment === "right" && "md:ml-auto md:text-right",
              alignment === "left" && "md:mr-auto md:text-left"
            )}
          >
            <h1 className="hero-title whitespace-pre-line text-white">{slide.title}</h1>
            {showSubtitle && <p className="text-white text-[21px] leading-[1.4] tracking-[0.025rem]">{subtitle}</p>}
            <div className={cn(
              "mt-10 flex flex-wrap justify-center gap-3 w-full",
              alignment === "left" && "md:justify-start",
              alignment === "right" && "md:justify-end"
            )}>
              <Button asChild className="bg-white text-black border border-white hover:bg-transparent hover:text-white px-5 min-h-11 min-w-[14.5rem] w-fit rounded-none text-base tracking-[0.025rem] normal-case font-normal transition-colors shadow-none">
                <Link href={slide.ctaLink}>{slide.cta}</Link>
              </Button>
              {slide.secondaryCtaText && slide.secondaryCtaHref && (
                <Button asChild className="bg-transparent text-white border border-white hover:bg-white hover:text-black px-5 min-h-11 min-w-[14.5rem] w-fit rounded-none text-base tracking-[0.025rem] normal-case font-normal transition-colors shadow-none">
                  <Link href={slide.secondaryCtaHref}>{slide.secondaryCtaText}</Link>
                </Button>
              )}
            </div>
          </div>
        </div>


        {/* --- NAVIGATION OVERLAYS --- */}
        {/* Dots Indicator */}
        <div className="absolute bottom-[calc(max(0px,var(--cookie-height,0px)-105px)+4px)] left-0 right-0 z-20 flex justify-center items-center gap-1">
          {slides.length > 1 && slides.map((_, index) => (
            <button
              key={index}
              onClick={() => selectSlide(index)}
              aria-current={currentSlide === index ? "true" : undefined}
              aria-label={`Ver diapositiva ${index + 1} de ${slides.length}`}
              className="w-11 h-11 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <span
                className={cn(
                  "w-2 h-2 rounded-full transition-colors duration-300",
                  currentSlide === index ? "bg-white" : "bg-white/50 hover:bg-white/80"
                )}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => { setUserPaused(!paused); setFocusInside(false) }}
            aria-label={paused ? "Reanudar presentación" : "Pausar presentación"}
            className="ml-2 w-11 h-11 flex items-center justify-center rounded-full text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            {paused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3 fill-current" />}
          </button>
        </div>

        {/* Left Side Arrow */}
        <button
          onClick={prevSlide}
          className="absolute left-1 lg:left-2 top-1/2 -translate-y-1/2 z-20 text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded hidden md:block"
          aria-label="Diapositiva anterior"
        >
          <ChevronLeft className="size-11 stroke-1" />
        </button>

        {/* Right Side Arrow */}
        <button
          onClick={nextSlide}
          className="absolute right-1 lg:right-2 top-1/2 -translate-y-1/2 z-20 text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded hidden md:block"
          aria-label="Diapositiva siguiente"
        >
          <ChevronRight className="size-11 stroke-1" />
        </button>
      </section>
    </>
  )
}
