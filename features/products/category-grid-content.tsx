"use client"

import Link from "next/link"
import Image from "next/image"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import type { Category } from "@/lib/types"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { useSection } from "@/features/studio/components/shell/use-section"

import { categoryImages } from "@/lib/constants"

export function CategoryGridContent({ categories }: { categories: Category[] }) {
    const reveal = useScrollReveal()
    // Title edited in Studio → Secciones → Colecciones
    const { title, subtitle } = useSection("collections")
    return (
        <section className="pt-[72px] pb-6 md:pt-[100px] md:pb-12 bg-white relative overflow-hidden">
            <div className="mx-auto px-[15px] md:px-0 max-w-[1920px]">
                <div className="text-center mb-8 md:mb-14">
                    {subtitle && <p className="collection-caption text-black mb-3">{subtitle}</p>}
                    <AnimatedTitle
                        text={title}
                        theme="light"
                        className="collection-title text-black text-center"
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-[5px] gap-y-0 md:gap-x-1.5 w-full mx-auto">
                    {categories.map((category, index) => (
                        <div
                            key={category.id} ref={reveal} data-reveal="category"
                            className="w-full flex flex-col items-center group"
                        >
                            <Link
                                href={`/tienda?category=${category.slug}`}
                                className="block w-full"
                            >
                                <div className="relative aspect-square w-full overflow-hidden bg-[#f4f3f0] rounded-none">
                                    <Image
                                        src={categoryImages[category.slug] || category.image_url || categoryImages.aretes}
                                        alt={category.name}
                                        fill
                                        sizes="(max-width: 767px) 50vw, (max-width: 1920px) 25vw, 480px"
                                        priority={index < 4}
                                        className="object-cover store-category-image"
                                    />
                                </div>
                                <div className="text-center">
                                    <h3 className="font-sans text-black text-[13px] md:text-sm font-normal tracking-[0.025rem] leading-[1.2] md:leading-[1.4] py-[11px] md:py-[15px]">
                                        {category.name}
                                    </h3>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
