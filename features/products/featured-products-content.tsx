"use client"

import Link from "next/link"
import { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, useGSAP)
}

import { Button } from "@/components/ui/button"
import ProductCard from "@/features/products/product-card"
import type { Product } from "@/lib/types"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { useSection } from "@/features/studio/components/shell/use-section"
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselPrevious,
    CarouselNext,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { MagneticButton } from "@/components/ui/magnetic-button"

export function FeaturedProductsContent({ products }: { products: Product[] }) {
    // Title edited in Studio → Secciones → Productos
    const { title, subtitle } = useSection("products")
    const sectionRef = useRef<HTMLElement>(null)

    useGSAP(() => {
        // Fade in carousel container smoothly
        gsap.fromTo(
            ".featured-carousel-gsap",
            { opacity: 0 },
            {
                opacity: 1,
                duration: 1.5,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 75%",
                    once: true,
                },
            }
        )

        // Fade in CTA button without Y translation
        gsap.fromTo(
            ".featured-cta-gsap",
            { opacity: 0 },
            {
                opacity: 1,
                duration: 1.2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: ".featured-cta-gsap",
                    start: "top 90%",
                    once: true,
                },
            }
        )
    }, { scope: sectionRef })

    return (
        <section ref={sectionRef} id="featured" className="pt-10 pb-12 md:pt-16 md:pb-20 lg:pt-20 lg:pb-24 bg-[#F5F5F5] relative overflow-hidden">
            <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-[1600px]">
                <div className="text-center mb-8 md:mb-12">
                    {subtitle && <p className="text-[10px] font-medium tracking-[0.4em] uppercase text-black/60 mb-3">{subtitle}</p>}
                    <AnimatedTitle
                        text={title}
                        theme="light"
                        className="text-2xl md:text-3xl lg:text-4xl font-serif text-black font-bold tracking-wide text-center"
                        duration={1.1}
                        stagger={0.03}
                        ease="power3.out"
                    />
                </div>

                {/* Carousel with store sizing */}
                {products.length > 0 ? (
                    <div className="relative px-0 md:px-4 featured-carousel-gsap opacity-0">
                        <Carousel
                            opts={{
                                align: "start",
                                loop: true,
                            }}
                            plugins={[
                                Autoplay({
                                    delay: 4000,
                                    stopOnInteraction: false,
                                    stopOnMouseEnter: true,
                                }) as any,
                            ]}
                            className="w-full"
                        >
                            <CarouselContent className="-ml-2 md:-ml-4">
                                {products.map((product, index) => (
                                    <CarouselItem key={product.id} className="pl-2 md:pl-4 basis-[48%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                                        <ProductCard product={product} index={index} />
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="hidden md:flex -left-5 bg-white/90 backdrop-blur-md border border-black/10 shadow-sm text-black hover:bg-black hover:text-white transition-all duration-300 h-11 w-11 rounded-none" />
                            <CarouselNext className="hidden md:flex -right-5 bg-white/90 backdrop-blur-md border border-black/10 shadow-sm text-black hover:bg-black hover:text-white transition-all duration-300 h-11 w-11 rounded-none" />
                        </Carousel>
                    </div>
                ) : null}

                {/* CTA button */}
                <div className="text-center mt-12 featured-cta-gsap opacity-0">
                    <div className="flex justify-center">
                        <Link href="/tienda" className="group inline-flex flex-col items-center">
                            <span className="font-serif font-bold uppercase tracking-[0.15em] text-xs text-black/80 group-hover:text-black transition-colors duration-300 mb-1.5">
                                VER TODA LA COLECCIÓN
                            </span>
                            <span className="w-full h-px bg-black/30 group-hover:bg-black transition-colors duration-300" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    )
}
