"use client"

import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { Star, ShieldCheck, Quote, Sparkles } from "lucide-react"
import { AnimatedLine } from "@/components/ui/text-reveal"
import { AnimatedTitle } from "@/components/ui/animated-title"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useSection } from "@/features/studio/components/shell/use-section"
import { testimonialsContent } from "@/features/studio/lib/section-content"

export function Testimonials() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const reveal = useScrollReveal()
  // Texts and testimonials edited in Studio → Secciones → Testimonios
  const { section, title, subtitle } = useSection("testimonials")
  const { intro, items: testimonials } = testimonialsContent(section)

  return (
    <section id="testimonials" className="py-10 md:py-16 lg:py-20 bg-white relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-[1600px]">
        <div className="text-center mb-8 md:mb-12 lg:mb-16">
          <div
            className="flex items-center justify-center gap-4 mb-6"
          >
            <AnimatedLine className="w-12 text-black/30" direction="right" />
            <span className="collection-caption text-black">{subtitle}</span>
            <AnimatedLine className="w-12 text-black/30" direction="left" />
          </div>

          <AnimatedTitle
            text={title}
            theme="light"
            className="collection-title text-black mb-5 text-center"
          />

          <p
            className="campaign-copy text-black max-w-3xl mx-auto whitespace-pre-line"
          >
            {intro}
          </p>
        </div>

        <div ref={reveal} data-reveal="carousel" className="relative px-1 md:px-4">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            plugins={reduced ? [] : [
              Autoplay({
                delay: 4000,
                stopOnInteraction: false,
                stopOnMouseEnter: true,
              }),
            ]}
            className="w-full"
          >
            <CarouselContent className="-ml-6">
              {testimonials.map((testimonial, index) => (
                <CarouselItem key={index} className="pl-6 basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                  <div
                    className="h-full"
                  >
                    <div className="relative h-full p-4 sm:p-6 md:p-8 bg-white border border-black/10 hover:border-black/30 transition-colors duration-500 flex flex-col group">
                      {/* Quote icon */}
                      <div className="absolute top-4 right-4 sm:top-8 sm:right-8 text-black/10 group-hover:text-black/20 transition-colors">
                        <Quote className="w-8 h-8 sm:w-12 sm:h-12" strokeWidth={1} />
                      </div>

                      {/* Stars */}
                      <div className="flex gap-0.5 sm:gap-1 mb-3 sm:mb-4" role="img" aria-label={`${testimonial.rating} de 5 estrellas`}>
                        {Array(testimonial.rating)
                          .fill(0)
                          .map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF37] fill-[#D4AF37]" strokeWidth={1} />
                          ))}
                      </div>

                      {/* Quote text */}
                      <p className="text-black/80 leading-relaxed text-sm md:text-base mb-4 sm:mb-6 flex-1 font-normal italic">
                        &ldquo;{testimonial.quote}&rdquo;
                      </p>

                      {/* Product purchased */}
                      {testimonial.product && (
                      <div className="mb-4 sm:mb-6 inline-flex items-center gap-1.5 sm:gap-2 self-start border-b border-black/10 pb-1.5 sm:pb-2">
                        <Sparkles className="w-3 h-3 text-black/80" strokeWidth={1.5} />
                        <span className="text-xs font-medium tracking-[0.025rem] text-black/80 truncate max-w-35 sm:max-w-none">
                          {testimonial.product}
                        </span>
                      </div>
                      )}

                      {/* User info */}
                      <div className="flex items-center gap-2 sm:gap-4">
                        {/* Avatar with initials */}
                        <div className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center shrink-0 border border-black/10">
                          <span className="text-[10px] sm:text-xs font-medium text-black tracking-widest">{testimonial.initials}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1 sm:gap-2 mb-0.5 sm:mb-1">
                            <p className="font-serif text-sm sm:text-base md:text-lg text-black truncate">{testimonial.name}</p>
                            {testimonial.verified && (
                              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black/60 shrink-0" strokeWidth={1.5} aria-label="Compra verificada" />
                            )}
                          </div>
                          {testimonial.location && (
                            <p className="text-xs font-normal text-black/70 tracking-[0.025rem] truncate">{testimonial.location}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex -left-4 bg-white border-black hover:bg-black hover:text-white rounded-none w-12 h-12 transition-colors" />
            <CarouselNext className="hidden md:flex -right-4 bg-white border-black hover:bg-black hover:text-white rounded-none w-12 h-12 transition-colors" />
          </Carousel>
        </div>
      </div>
    </section>
  )
}
