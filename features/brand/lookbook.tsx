"use client"

import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { AnimatedLine } from "@/components/ui/text-reveal"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { useSection } from "@/features/studio/components/shell/use-section"
import { lookbookContent, type LookbookStory } from "@/features/studio/lib/section-content"

export function Lookbook() {
    // Texts and stories edited in Studio → Secciones → Lookbook
    const { section, title, subtitle } = useSection("lookbook")
    const { intro, stories } = lookbookContent(section)

    return (
        <section id="lookbook" className="pt-12 md:pt-24 pb-0 bg-white overflow-hidden">
            {/* Centered Title Block */}
            <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-[1490px] mb-12">
                <div className="text-center">
                    <div
                        className="flex items-center justify-center gap-4 mb-4"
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
                        className="campaign-copy max-w-3xl mx-auto text-black whitespace-pre-line"
                    >
                        {intro}
                    </p>
                </div>
            </div>

            {/* Continuous Full-Bleed Grid Items */}
            <div className="w-full flex flex-col">
                {stories.map((story, index) => (
                    <CollectionItem key={`${index}-${story.title}`} collection={story} index={index} />
                ))}
            </div>
        </section>
    )
}

function CollectionItem({ collection, index }: { collection: LookbookStory, index: number }) {
    const isEven = index % 2 === 0

    const reveal = useScrollReveal()

    return (
        <div
            ref={reveal} data-reveal="campaign"
            className="campaign-grid grid lg:grid-cols-2 gap-0 items-stretch w-full"
        >
            {/* Image Side */}
            <div
                className={cn(
                    "relative overflow-hidden w-full lg:min-h-[min(50vw,56rem)] bg-neutral-100/50",
                    isEven ? "lg:order-2" : "lg:order-1"
                )}
            >
                <div
                    className="absolute inset-0"
                >
                    <Image
                        src={collection.image}
                        alt={collection.imageAlt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                </div>
            </div>

            {/* Text Side */}
            <div
                className={cn(
                    "campaign-panel bg-white",
                    isEven ? "lg:order-1" : "lg:order-2"
                )}
            >
                <div className="space-y-4">
                    {collection.label && (
                        <span
                            className="collection-caption text-black"
                        >
                            {collection.label}
                        </span>
                    )}
                    <h3
                        className="campaign-title text-black"
                    >
                        {collection.title}
                    </h3>
                </div>

                {collection.description && (
                    <p
                        className="campaign-copy text-black whitespace-pre-line"
                    >
                        {collection.description}
                    </p>
                )}

                <div className="flex flex-col items-start">
                    {collection.links.map((link, idx) => (
                        <Link
                            key={idx}
                            href={link.href}
                            className="campaign-link hover:opacity-70 text-black"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
