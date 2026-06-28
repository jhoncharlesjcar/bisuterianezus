"use client"

import { Header } from "@/components/layout/header"
import Image from "next/image"
import { motion } from "framer-motion"
import { Star, Gem, Heart, Sparkles, UserCheck } from "lucide-react"

// Animation variants
const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] }
    }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15
        }
    }
};

export default function Nosotros() {
    return (
        <main className="min-h-screen bg-[#FAFAFA] selection:bg-[#B59D7C]/20 overflow-hidden">
            <Header variant="solid" />

            {/* Mantener el padding top gigante para respetar el Header fijo en Desktop */}
            <div className="pt-40 lg:pt-[400px] pb-32">
                <div className="container mx-auto px-4 max-w-7xl">

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">

                        {/* COLUMNA IZQUIERDA: Textos y Grilla */}
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-50px" }}
                            variants={staggerContainer}
                            className="flex flex-col"
                        >
                            {/* Eyebrow */}
                            <motion.div variants={fadeUp} className="flex items-center gap-6 mb-8">
                                <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-black/60">
                                    Nuestra Historia
                                </span>
                                <div className="h-px bg-black/10 flex-1"></div>
                            </motion.div>

                            {/* Titular */}
                            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-[64px] leading-[1.1] font-serif font-light text-black mb-8 tracking-tight">
                                Elegancia redefinida para <br className="hidden lg:block" /> la mujer moderna
                            </motion.h1>

                            {/* Párrafo */}
                            <motion.p variants={fadeUp} className="text-black/70 text-base md:text-lg font-light leading-relaxed mb-12 max-w-xl">
                                En Nezus Bisutería, creemos que cada mujer es única y lo expresamos a través de cada accesorio que diseñamos para ti; piezas que combinan el diseño contemporáneo con un aura de elegancia, creando colecciones para resaltar tu estilo único.
                            </motion.p>

                            {/* Divisor */}
                            <motion.hr variants={fadeUp} className="border-black/10 w-full mb-12" />

                            {/* Grilla 2x2 */}
                            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10 mb-16">
                                {/* Item 1 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <Gem className="w-5 h-5 text-black/50" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Piezas Únicas</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Cada uno de nuestros productos son piezas unicas con diseños unicos garantizando la exclusividad.
                                    </p>
                                </motion.div>

                                {/* Item 2 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <Heart className="w-5 h-5 text-black/50" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Estética Radiante</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Siluetas que redefinen la geometría de la elegancia, donde cada piedra y elemento juega con la luz creando un diseño deslumbrante.
                                    </p>
                                </motion.div>

                                {/* Item 3 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <Sparkles className="w-5 h-5 text-black/50" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Hecho con Amor</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Cada pieza es elaborada 100% a mano, con técnicas artesanales que garantizan un brillo único y duradero.
                                    </p>
                                </motion.div>

                                {/* Item 4 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <UserCheck className="w-5 h-5 text-black/50" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Sofisticación Absoluta</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Asesoría de estilo exclusiva, asistiéndote en la selección de la joya perfecta para que seas el centro de atención en esos momentos trascendentales y especiales.
                                    </p>
                                </motion.div>
                            </motion.div>

                            {/* Caja de Misión (Pink Box) */}
                            <motion.div variants={fadeUp} className="bg-linear-to-br from-[#FFF4F5] to-[#FCE4E7] p-5 md:p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5 rounded-sm">
                                {/* Sello / Logo en el bloque */}
                                <div className="w-16 h-16 shrink-0 relative">
                                    <Image
                                        src="/club-emblem.png"
                                        alt="Emblema Nezus"
                                        fill
                                        className="object-contain drop-shadow-sm"
                                    />
                                </div>
                                <div>
                                    <span className="text-[8px] font-medium tracking-[0.25em] uppercase text-black/50 block mb-2">Nuestra Misión</span>
                                    <p className="font-serif italic text-sm md:text-base text-black/80 leading-relaxed">
                                        "Crear piezas únicas que capturen la esencia de cada mujer, combinando materiales de alta calidad con diseños innovadores que reflejen su personalidad y estilo."
                                    </p>
                                </div>
                            </motion.div>

                        </motion.div>

                        {/* COLUMNA DERECHA: Imagen y Tarjeta */}
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-50px" }}
                            variants={fadeUp}
                            className="relative h-[600px] lg:h-[850px] w-full mt-10 lg:mt-0"
                        >
                            {/* Imagen Principal */}
                            <div className="absolute inset-0 bg-[#EAEAEA] overflow-hidden">
                                <Image
                                    src="/images/nosotros-showroom.png"
                                    alt="Piezas únicas Nezus"
                                    fill
                                    className="object-cover hover:scale-105 transition-transform duration-[2s] ease-[cubic-bezier(0.32,0.72,0,1)]"
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                />
                            </div>

                            {/* Floating Review Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 40, x: -20 }}
                                whileInView={{ opacity: 1, y: 0, x: 0 }}
                                transition={{ duration: 1, delay: 0.4, ease: [0.32, 0.72, 0, 1] }}
                                viewport={{ once: true }}
                                className="absolute -bottom-6 -left-4 md:-left-8 p-5 max-w-[160px] md:max-w-[200px] z-10 backdrop-blur-lg bg-white/15 border border-white/25 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.3)]"
                            >
                                <div className="flex gap-0.5 mb-3">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Star key={i} className="w-2.5 h-2.5 fill-[#D4AF37] text-[#D4AF37]" />
                                    ))}
                                </div>
                                <p className="font-serif text-xs md:text-sm text-black/90 mb-4 leading-snug">
                                    "accesorios que elevan cualquier look."
                                </p>
                                <hr className="border-white/30 mb-2" />
                                <span className="text-[7px] tracking-[0.2em] font-medium text-black/50 uppercase">
                                    El encanto del detalle
                                </span>
                            </motion.div>
                        </motion.div>

                    </div>

                </div>
            </div>
        </main >
    )
}
