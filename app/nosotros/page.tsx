"use client"

import { Header } from "@/components/layout/header"
import Image from "next/image"
import { motion } from "framer-motion"
import { Star, Gem, Heart, Sparkles, UserCheck } from "lucide-react"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { StoreMap } from "@/components/brand/store-map"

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

            {/* Mantener el padding top adecuado para respetar el Header fijo en Desktop */}
            <div className="pt-52 lg:pt-60 pb-32">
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
                            <AnimatedTitle
                                text={"Artesanía con alma,\ndiseño con intención"}
                                theme="light"
                                className="text-4xl md:text-5xl lg:text-[64px] leading-[1.1] font-serif font-light text-black mb-8 tracking-tight text-left"
                                duration={1.1}
                                stagger={0.03}
                                ease="power3.out"
                            />

                            {/* Párrafo */}
                            <motion.p variants={fadeUp} className="text-black/70 text-base md:text-lg font-light leading-relaxed mb-12 max-w-xl">
                                En Nezus creemos que cada pieza comienza mucho antes de tomar forma. Comienza con una idea, una emoción y el deseo de crear algo que no pueda ser reemplazado por la producción en serie. Aquí, el tiempo invertido no es un costo; es parte de su valor.
                            </motion.p>

                            {/* Divisor */}
                            <motion.hr variants={fadeUp} className="border-black/10 w-full mb-12" />

                            {/* Grilla 2x2 */}
                            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10 mb-16">
                                {/* Item 1 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <Gem className="w-5 h-5 text-black/60" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Tiempo & Dedicación</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Cada diseño es elaborado con paciencia y precisión. El valor no reside en la prisa, sino en el cuidado de cada detalle.
                                    </p>
                                </motion.div>

                                {/* Item 2 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <Heart className="w-5 h-5 text-black/60" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Identidad Propia</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Nuestras piezas no buscan parecer exclusivas: lo son por las manos que las crean y por la historia que cada una transmite.
                                    </p>
                                </motion.div>

                                {/* Item 3 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <Sparkles className="w-5 h-5 text-black/60" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Artesanía Fina</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Creaciones hechas 100% a mano con metales y cristales seleccionados para perdurar y celebrar tu autenticidad.
                                    </p>
                                </motion.div>

                                {/* Item 4 */}
                                <motion.div variants={fadeUp}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <UserCheck className="w-5 h-5 text-black/60" strokeWidth={1.5} />
                                        <h3 className="text-lg font-serif font-medium text-black">Exclusividad Accesible</h3>
                                    </div>
                                    <p className="text-black/60 font-light text-sm leading-relaxed">
                                        Creemos que la exclusividad no debe depender del precio. Acercamos el diseño de autor sin comprometer la calidad.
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
                                    <span className="text-[8px] font-medium tracking-[0.25em] uppercase text-black/60 block mb-2">Filosofía de Experiencia</span>
                                    <p className="font-serif italic text-sm md:text-base text-black/80 leading-relaxed">
                                        "Nezus es un atelier digital donde la tecnología permanece en silencio para que la artesanía sea la protagonista. Diseñamos experiencias que acompañan historias, celebran la autenticidad y permanecen en la memoria."
                                    </p>
                                </div>
                            </motion.div>

                        </motion.div>

                        {/* COLUMNA DERECHA: Imagen y Reseña */}
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-50px" }}
                            variants={fadeUp}
                            className="flex flex-col gap-6 w-full mt-10 lg:mt-0"
                        >
                            {/* Imagen Principal */}
                            <div className="relative h-125 lg:h-187.5 w-full bg-[#EAEAEA] overflow-hidden rounded-none border border-black/5">
                                <Image
                                    src="/images/nosotros-showroom.png"
                                    alt="Piezas únicas Nezus"
                                    fill
                                    className="object-cover hover:opacity-95 transition-opacity duration-700 ease-out"
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                />
                            </div>

                            {/* Reseña en texto debajo de la imagen */}
                            <div className="flex flex-col items-start text-left space-y-3 px-2">
                                <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Star key={i} className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" strokeWidth={1} />
                                    ))}
                                </div>
                                <p className="font-serif text-base md:text-lg italic text-black/80 leading-relaxed max-w-xl">
                                    "Una creación hecha con intención, identidad y cuidado."
                                </p>
                                <span className="text-[9px] tracking-[0.25em] font-medium text-black/60 uppercase block">
                                    — El encanto de lo auténtico
                                </span>
                            </div>
                        </motion.div>

                    </div>

                    {/* Store Map Section */}
                    <div className="mt-20">
                        <StoreMap />
                    </div>

                </div>
            </div>
        </main >
    )
}
