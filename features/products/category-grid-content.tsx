"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import type { Category } from "@/lib/types"

import { fallbackCategories, categoryImages } from "@/lib/constants"
import { TextReveal, RevealWrapper, AnimatedLine } from "@/components/ui/text-reveal"

export function CategoryGridContent({ categories }: { categories: Category[] }) {
    return (
        <section className="py-10 md:py-16 lg:py-20 bg-white relative overflow-hidden">
            <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                    className="text-center mb-12 md:mb-20"
                >
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif text-black font-normal tracking-wide">
                        Comprar por categoría
                    </h2>
                </motion.div>

                <div className="flex flex-wrap justify-center gap-4 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
                    {categories.map((category, index) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: index * 0.1, duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                            className="w-[calc(50%-8px)] sm:w-[220px] md:w-[260px] lg:w-[280px] flex flex-col items-center group"
                        >
                            <Link
                                href={`/tienda?category=${category.slug}`}
                                className="block w-full"
                            >
                                <div className="relative aspect-square w-full overflow-hidden mb-4 bg-[#F9F6F0]">
                                    <Image
                                        src={category.image_url || categoryImages[category.slug] || categoryImages.aretes}
                                        alt={category.name}
                                        fill
                                        sizes="(max-width: 640px) 50vw, 280px"
                                        priority={index < 4}
                                        className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.25,0.4,0,1)] group-hover:scale-105"
                                    />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-black text-xs md:text-sm font-normal tracking-wide transition-colors duration-300 group-hover:text-pink-400">
                                        {category.name}
                                    </h3>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
