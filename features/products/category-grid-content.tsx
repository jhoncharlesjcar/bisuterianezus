"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import type { Category } from "@/lib/types"

import { fallbackCategories, categoryImages } from "@/lib/constants"
import { TextReveal, RevealWrapper, AnimatedLine } from "@/components/ui/text-reveal"

export function CategoryGridContent({ categories }: { categories: Category[] }) {
    return (
        <section className="pt-10 pb-6 md:pt-16 md:pb-10 lg:pt-20 lg:pb-12 bg-white relative overflow-hidden">
            <div className="container mx-auto px-2 md:px-4 max-w-[1490px]">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                    className="text-center mb-8 md:mb-12"
                >
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif text-black font-bold tracking-wide">
                        Comprar por categoría
                    </h2>
                </motion.div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-1 w-full mx-auto">
                    {categories.map((category, index) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: index * 0.1, duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                            className="w-full flex flex-col items-center group"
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
