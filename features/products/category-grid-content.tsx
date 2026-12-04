"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import type { Category } from "@/lib/types"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { useSection } from "@/features/studio/components/shell/use-section"

import { fallbackCategories, categoryImages } from "@/lib/constants"
import { TextReveal, RevealWrapper, AnimatedLine } from "@/components/ui/text-reveal"

export function CategoryGridContent({ categories }: { categories: Category[] }) {
    // Title edited in Studio → Secciones → Colecciones
    const { title, subtitle } = useSection("collections")
    return (
        <section className="py-16 md:py-24 lg:py-28 bg-white relative overflow-hidden">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="text-center mb-10 md:mb-16">
                    {subtitle && <p className="text-[10px] font-medium tracking-[0.4em] uppercase text-black/60 mb-3">{subtitle}</p>}
                    <AnimatedTitle
                        text={title}
                        theme="light"
                        className="text-3xl md:text-4xl lg:text-5xl font-serif text-black font-normal tracking-wide text-center"
                        duration={1.1}
                        stagger={0.03}
                        ease="power3.out"
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 lg:gap-8 w-full mx-auto">
                    {categories.map((category, index) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: index * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="w-full flex flex-col items-center group"
                        >
                            <Link
                                href={`/tienda?category=${category.slug}`}
                                className="block w-full"
                            >
                                <div className="relative aspect-square w-full overflow-hidden mb-4 bg-[#F9F6F0] rounded-none">
                                    <Image
                                        src={categoryImages[category.slug] || category.image_url || categoryImages.aretes}
                                        alt={category.name}
                                        fill
                                        sizes="(max-width: 640px) 50vw, 280px"
                                        priority={index < 4}
                                        className="object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(0.25,0.4,0,1)] group-hover:scale-103"
                                    />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-black text-xs md:text-sm font-normal tracking-wider transition-colors duration-300 group-hover:text-[#D4AF37] uppercase">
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
