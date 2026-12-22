"use client"

import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import Link from "next/link"
import { useMediaQuery } from "@/hooks/use-media-query"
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

export function FeaturedProductsContent({ products }: { products: Product[] }) {
    // Title edited in Studio → Secciones → Productos
    const { title, subtitle } = useSection("products")
    const reveal = useScrollReveal()
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")

    return (
        <section id="featured" className="pt-12 pb-14 md:pt-16 md:pb-20 bg-white relative overflow-hidden">
            <div className="mx-auto px-4 md:px-6 lg:px-10 max-w-[1920px]">
                <div className="text-center mb-8 md:mb-14">
                    {subtitle && <p className="collection-caption text-black mb-3">{subtitle}</p>}
                    <AnimatedTitle
                        text={title}
                        theme="light"
                        className="collection-title text-black text-center"
                    />
                </div>

                {/* Carousel with store sizing */}
                {products.length > 0 ? (
                    <div ref={reveal} data-reveal="carousel" className="relative px-0 md:px-4">
                        <Carousel
                            opts={{
                                align: "start",
                                loop: true,
                            }}
                            plugins={reducedMotion ? [] : [
                                Autoplay({
                                    delay: 4000,
                                    stopOnInteraction: false,
                                    stopOnMouseEnter: true,
                                }) as any,
                            ]}
                            className="w-full"
                        >
                            <CarouselContent className="-ml-2 md:-ml-2.5">
                                {products.map((product, index) => (
                                    <CarouselItem key={product.id} className="pl-2 md:pl-2.5 basis-[48%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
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
                <div className="text-center mt-4 md:mt-7">
                    <div className="flex justify-center">
                        <Link href="/tienda" className="group inline-flex min-h-11 flex-col items-center justify-center">
                            <span className="font-sans font-normal text-base tracking-[0.025rem] text-black mb-1">
                                Ver toda la colección
                            </span>
                            <span className="w-full h-px bg-black group-hover:bg-black/50 transition-colors duration-300" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    )
}
