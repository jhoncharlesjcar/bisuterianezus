"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { useRef } from "react"
import { cn } from "@/lib/utils"
import { RevealWrapper, AnimatedLine } from "@/components/ui/text-reveal"

const collections = [
    {
        id: 1,
        title: "Resplandor Estival",
        subtitle: "Estilo Urbano",
        description: "Una celebración del brillo vibrante. Diseños radiantes que capturan la esencia del verano y resaltan tu magnetismo natural bajo cualquier luz con el estilo contemporáneo que define tu día a día.",
        image: "/images/lifestyle/lifestyle-aretes-mandala-negro-celeste.png",
        links: [
            { label: "Comprar ahora", href: "/tienda?category=resplandor-estival" },
            { label: "Descubrir más", href: "/tienda?category=resplandor-estival" },
        ]
    },
    {
        id: 2,
        title: "Elegancia Nocturna",
        subtitle: "Reflejo Estelar",
        description: "Aretes y collares que capturan la refracción de las estrellas. El complemento definitivo para cenas de gala o noches memorables, donde el brillo y las formas exclusivas son las protagonistas absolutas.",
        image: "/images/lifestyle/product_17_lifestyle.png",
        links: [
            { label: "Comprar ahora", href: "/tienda?category=elegancia-nocturna" },
            { label: "Descubrir más", href: "/tienda?category=elegancia-nocturna" },
        ]
    },
    {
        id: 3,
        title: "Geometría del Lujo",
        subtitle: "Colección Exclusiva",
        description: "El encanto de la geometría cristalina. Formas arquitectónicas y siluetas expresivas donde cada faceta crea un espectáculo de sofisticación incomparable para elevar tu estilo al siguiente nivel.",
        image: "/images/lifestyle/lifestyle-corazon-piedras-verdes.png",
        links: [
            { label: "Comprar ahora", href: "/tienda?category=geometria-del-lujo" },
            { label: "Descubrir más", href: "/tienda?category=geometria-del-lujo" },
        ]
    },
]

export function Lookbook() {
    const containerRef = useRef<HTMLDivElement>(null)

    return (
        <section id="lookbook" ref={containerRef} className="pt-12 pb-0 bg-white overflow-hidden">
            {/* Centered Title Block */}
            <div className="container mx-auto px-4 md:px-8 lg:px-12 max-w-[1490px] mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                    className="text-center"
                >
                    <div className="flex items-center justify-center gap-4 mb-4">
                        <AnimatedLine className="w-12 text-black/30" direction="right" />
                        <span className="text-black text-xs font-bold tracking-[0.4em] uppercase" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>Editorial</span>
                        <AnimatedLine className="w-12 text-black/30" direction="left" />
                    </div>
                    <RevealWrapper>
                        <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif text-black mb-6 leading-[1.1] font-light">
                            Lookbook <span className="italic">2026</span>
                        </h2>
                    </RevealWrapper>
                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="max-w-xl mx-auto text-black/60 font-light leading-relaxed tracking-wide text-sm md:text-base"
                    >
                        Una narrativa visual de elegancia, sofisticación y brillo absoluto. Descubre la pieza que eleva tu estilo al siguiente nivel.
                    </motion.p>
                </motion.div>
            </div>

            {/* Continuous Full-Bleed Grid Items */}
            <div className="w-full flex flex-col">
                {collections.map((collection, index) => (
                    <CollectionItem key={collection.id} collection={collection} index={index} />
                ))}
            </div>
        </section>
    )
}

function CollectionItem({ collection, index }: { collection: any, index: number }) {
    const itemRef = useRef<HTMLDivElement>(null)
    const isEven = index % 2 === 0

    // Real parallax effect using useScroll + useTransform
    const { scrollYProgress } = useScroll({
        target: itemRef,
        offset: ["start end", "end start"],
    })

    const imageY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"])

    return (
        <div 
            ref={itemRef} 
            className="grid lg:grid-cols-2 gap-0 items-stretch w-full border-b border-black/5 last:border-b-0"
        >
            {/* Image Side with Parallax */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
                className={cn(
                    "relative overflow-hidden w-full h-full min-h-[420px] lg:min-h-[600px] bg-neutral-100/50",
                    isEven ? "lg:order-2" : "lg:order-1"
                )}
            >
                <motion.div
                    style={{ y: imageY }}
                    className="absolute inset-[-10%] w-[120%] h-[120%]"
                >
                    <Image
                        src={collection.image}
                        alt={collection.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                </motion.div>
            </motion.div>

            {/* Text Side */}
            <motion.div
                initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                className={cn(
                    "bg-white p-8 md:p-16 lg:p-24 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8",
                    isEven ? "lg:order-1" : "lg:order-2"
                )}
            >
                <div className="space-y-4">
                    <span 
                        className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/50" 
                        style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
                    >
                        {collection.subtitle}
                    </span>
                    <h3 
                        className="text-3xl md:text-4xl lg:text-5xl font-bold text-black tracking-wide leading-snug" 
                        style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
                    >
                        {collection.title}
                    </h3>
                </div>

                <p 
                    className="text-sm md:text-base text-black/80 font-bold leading-relaxed tracking-wide" 
                    style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
                >
                    {collection.description}
                </p>

                <div className="flex flex-col gap-4 pt-4">
                    {collection.links.map((link: any, idx: number) => (
                        <Link
                            key={idx}
                            href={link.href}
                            className="underline underline-offset-4 hover:opacity-75 transition-all text-xs font-bold tracking-[0.15em] uppercase text-black self-start"
                            style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </motion.div>
        </div>
    )
}
