"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { useRef } from "react"
import { cn } from "@/lib/utils"
import { RevealWrapper, AnimatedLine } from "@/components/ui/text-reveal"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger)
}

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
                <div className="text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="flex items-center justify-center gap-4 mb-4"
                    >
                        <AnimatedLine className="w-12 text-black/30" direction="right" />
                        <span className="text-black text-xs font-bold tracking-[0.4em] uppercase" style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}>Editorial</span>
                        <AnimatedLine className="w-12 text-black/30" direction="left" />
                    </motion.div>
                    
                    <AnimatedTitle
                        text="Lookbook 2026"
                        theme="light"
                        className="text-3xl md:text-5xl lg:text-6xl font-serif text-black mb-6 leading-[1.1] font-light text-center"
                        duration={1.1}
                        stagger={0.03}
                        ease="power3.out"
                    />
                    
                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="max-w-xl mx-auto text-black/60 font-light leading-relaxed tracking-wide text-sm md:text-base"
                    >
                        Una narrativa visual de elegancia, sofisticación y brillo absoluto. Descubre la pieza que eleva tu estilo al siguiente nivel.
                    </motion.p>
                </div>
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
    const imageContainerRef = useRef<HTMLDivElement>(null)
    const imageRef = useRef<HTMLDivElement>(null)
    const isEven = index % 2 === 0

    const { config: studioConfig } = useStudioConfig()
    const motionConfig = studioConfig.motion

    useGSAP(
        () => {
            if (!imageContainerRef.current || !imageRef.current) return
            
            if (!motionConfig.enabled) {
                gsap.set(imageContainerRef.current, { clipPath: "inset(0% 0% 0% 0%)" })
                return
            }

            // Reveal mask vertical sweep (clipPath)
            gsap.fromTo(
                imageContainerRef.current,
                { clipPath: "inset(0% 0% 100% 0%)" },
                {
                    clipPath: "inset(0% 0% 0% 0%)",
                    duration: motionConfig.defaultDuration * 1.5,
                    ease: motionConfig.defaultEase === 'luxury' ? "power3.out" : "power2.out",
                    scrollTrigger: motionConfig.scrollTrigger ? {
                        trigger: imageContainerRef.current,
                        start: "top 85%",
                        toggleActions: "play none none reverse",
                    } : undefined,
                }
            )

            // Subtle parallax vertical offset (8% travel)
            gsap.fromTo(
                imageRef.current,
                { yPercent: -8 },
                {
                    yPercent: 8,
                    ease: "none",
                    scrollTrigger: motionConfig.scrollTrigger ? {
                        trigger: imageContainerRef.current,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 1.2,
                    } : undefined,
                }
            )
        },
        { dependencies: [motionConfig], scope: itemRef }
    )

    return (
        <div 
            ref={itemRef} 
            className="grid lg:grid-cols-2 gap-0 items-stretch w-full border-b border-black/5 last:border-b-0"
        >
            {/* Image Side with Parallax */}
            <div
                ref={imageContainerRef}
                className={cn(
                    "relative overflow-hidden w-full h-full min-h-[420px] lg:min-h-[600px] bg-neutral-100/50",
                    isEven ? "lg:order-2" : "lg:order-1"
                )}
                style={{ clipPath: "inset(0% 0% 100% 0%)" }}
            >
                <div
                    ref={imageRef}
                    className="absolute inset-[-10%] w-[120%] h-[120%]"
                >
                    <Image
                        src={collection.image}
                        alt={collection.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                </div>
            </div>

            {/* Text Side */}
            <motion.div
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                    "bg-white p-8 md:p-16 lg:p-24 flex flex-col justify-center items-start text-left space-y-6 lg:space-y-8",
                    isEven ? "lg:order-1" : "lg:order-2"
                )}
            >
                <div className="space-y-4">
                    <span 
                        className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/60" 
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
