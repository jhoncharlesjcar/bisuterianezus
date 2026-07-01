"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import ProductCard from "@/features/products/product-card"
import type { Product } from "@/lib/types"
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
    return (
        <section id="featured" className="pt-10 pb-12 md:pt-16 md:pb-20 lg:pt-20 lg:pb-24 bg-[#F5F5F5] relative overflow-hidden">
            <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-[1600px]">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                    className="text-center mb-8 md:mb-12"
                >
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif text-black font-bold tracking-wide">
                        A punto para brillar
                    </h2>
                </motion.div>

                {/* Carousel with store sizing */}
                {products.length > 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative px-0 md:px-4"
                    >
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
                    </motion.div>
                ) : null}

                {/* CTA button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                    className="text-center mt-12"
                >
                    <div className="flex justify-center">
                        <Link href="/tienda" className="group inline-flex flex-col items-center">
                            <span className="font-serif font-bold uppercase tracking-[0.15em] text-xs text-black/80 group-hover:text-black transition-colors duration-300 mb-1.5">
                                VER TODA LA COLECCIÓN
                            </span>
                            <span className="w-full h-px bg-black/30 group-hover:bg-black transition-colors duration-300" />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
