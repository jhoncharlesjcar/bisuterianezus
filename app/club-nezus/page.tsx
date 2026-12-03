"use client"

import { Header } from "@/components/layout/header"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import {
    Check,
    Plus,
    MessageCircle,
    CalendarCheck,
    HelpCircle,
    Gift,
    Gem,
    Star,
} from "lucide-react"

/* ── animation variants ── */
const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] },
    },
}
const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
}

/* ── benefits data ── */
const benefits = [
    { label: "10% de descuento al registrarte online", bronze: true, silver: true, gold: true },
    { label: "Novedades sobre colecciones y tendencias", bronze: true, silver: true, gold: true },
    { label: "Invitaciones a preventas exclusivas", bronze: true, silver: true, gold: true },
    { label: "Vale de cumpleaños con descuento", bronze: true, silver: true, gold: true },
    { label: "Eventos especiales", bronze: false, silver: true, gold: true },
    { label: "Envío estándar gratuito", bronze: false, silver: true, gold: true },
    { label: "Recompensa según el nivel", bronze: "—", silver: "Cupón especial", gold: "Regalo oro" },
]

/* ── FAQ data ── */
const faqs = [
    {
        q: "¿Por qué debería unirme al Club Nezus?",
        a: "Al unirte al Club Nezus, accedes a descuentos exclusivos, preventas, regalos de cumpleaños, envío gratuito y experiencias VIP reservadas solo para nuestras socias. Además, recibirás un 10% de descuento inmediato en tu primera compra.",
    },
    {
        q: "¿Cómo acumulo puntos con mis compras?",
        a: "Cada compra que realices en nuestra tienda online o showroom suma automáticamente a tu nivel. Las compras acumuladas en 12 meses determinan si asciendes a Plata (desde S/250) u Oro (desde S/600).",
    },
    {
        q: "¿Cómo funciona mi código de descuento?",
        a: "Al registrarte recibirás un código único por correo electrónico y WhatsApp. Podrás aplicarlo en tu próxima compra online en el carrito de compras. El descuento aplica solo en artículos sin promoción vigente.",
    },
    {
        q: "¿Cómo se calcula mi nivel?",
        a: "Tu nivel se calcula en base al monto total de compras realizadas en los últimos 12 meses. Bronce es automático al registrarte, Plata se alcanza con S/250 acumulados y Oro con S/600 acumulados.",
    },
]

/* ── FAQ Item ── */
function FaqItem({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false)
    return (
        <div className="border-b border-black/10">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between py-5 text-left group"
            >
                <span className="text-sm md:text-base font-medium text-black pr-8">{q}</span>
                <Plus
                    className={`w-4 h-4 text-black/60 shrink-0 transition-transform duration-300 ${open ? "rotate-45" : ""}`}
                />
            </button>
            <motion.div
                initial={false}
                animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
            >
                <p className="pb-6 text-sm text-black/60 font-light leading-relaxed max-w-3xl">
                    {a}
                </p>
            </motion.div>
        </div>
    )
}

/* ── Product card type ── */
interface Product {
    id: string
    name: string
    price: number
    images: string[]
    slug: string
}

/* ══════════════════════════════════════════════════════════ */
export default function ClubNezus() {
    const [products, setProducts] = useState<Product[]>([])

    useEffect(() => {
        createClient()
            .from("products")
            .select("id, name, price, slug, image_url")
            .order("created_at", { ascending: false })
            .limit(4)
            .then(({ data }) => {
                if (data) {
                    setProducts(data.map((p) => ({
                        id: p.id,
                        name: p.name,
                        price: Number(p.price),
                        slug: p.slug,
                        images: p.image_url ? [p.image_url] : [],
                    })))
                }
            })
    }, [])

    return (
        <main className="min-h-screen bg-white selection:bg-[#B59D7C]/20 overflow-hidden">
            <Header variant="solid" />

            <div className="pt-32 lg:pt-55">
                {/* ═══════════════════════════════════════════
                    SECCIÓN 1 — HERO BANNER
                ═══════════════════════════════════════════ */}
                <section className="bg-[#F8E8E0] relative overflow-hidden">
                    <div className="container mx-auto px-4 max-w-7xl">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={stagger}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-20 lg:py-32"
                        >
                            {/* Left — Text */}
                            <div className="flex flex-col items-start text-left order-2 lg:order-1">
                                <motion.h1
                                    variants={fadeUp}
                                    className="text-5xl md:text-6xl lg:text-7xl font-serif font-light text-black mb-6 tracking-tight"
                                >
                                    Club Nezus
                                </motion.h1>
                                <motion.p
                                    variants={fadeUp}
                                    className="text-black/70 text-base md:text-lg font-light leading-relaxed max-w-md mb-10"
                                >
                                    Únete hoy mismo al Club Nezus y benefíciate de nuestros premios,
                                    regalos y experiencias exclusivas.
                                </motion.p>
                                <motion.div variants={fadeUp}>
                                    <Link
                                        href="/registro"
                                        className="inline-block bg-black text-white text-xs uppercase tracking-[0.15em] font-medium px-10 py-4 hover:bg-black/85 transition-colors"
                                    >
                                        Únete ahora
                                    </Link>
                                </motion.div>
                            </div>

                            {/* Right — Emblem */}
                            <motion.div
                                variants={fadeUp}
                                className="flex items-center justify-center relative order-1 lg:order-2"
                            >
                                <div className="w-80 h-80 md:w-120 md:h-120 lg:w-137.5 lg:h-137.5 relative">
                                    <Image
                                        src="/club-emblem.png"
                                        alt="Emblema Club Nezus"
                                        fill
                                        className="object-contain drop-shadow-2xl scale-125 lg:scale-150 origin-center"
                                        priority
                                    />
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 2 — TABLA DE NIVELES
                ═══════════════════════════════════════════ */}
                <section className="bg-white py-24 lg:py-32">
                    <div className="container mx-auto px-4 max-w-5xl">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            variants={stagger}
                            className="text-center mb-16"
                        >
                            <motion.h2
                                variants={fadeUp}
                                className="text-3xl md:text-4xl lg:text-5xl font-serif font-light text-black mb-4 tracking-tight"
                            >
                                Ventajas exclusivas del Club Nezus
                            </motion.h2>
                            <motion.p variants={fadeUp} className="text-black/50 text-sm font-light">
                                Ventajas que aumentan en función de tu condición como clienta privilegiada.
                            </motion.p>
                        </motion.div>

                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            variants={fadeUp}
                        >
                            {/* Tier headers */}
                            <div className="grid grid-cols-[1fr_auto_auto_auto] md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-4 items-end mb-8 text-center">
                                <div className="text-left">
                                    <span className="text-xs font-medium tracking-[0.15em] uppercase text-black/40">
                                        Recompensas
                                    </span>
                                </div>
                                {/* Bronze */}
                                <div className="flex flex-col items-center gap-2">
                                    <Gem className="w-8 h-8 text-[#CD7F32]" strokeWidth={1} />
                                    <span className="text-sm font-medium text-black">Bronce</span>
                                </div>
                                {/* Silver */}
                                <div className="flex flex-col items-center gap-2">
                                    <Gem className="w-8 h-8 text-[#A8A8A8]" strokeWidth={1} />
                                    <span className="text-sm font-medium text-black">Plata</span>
                                    <span className="text-[10px] text-black/40">de S/250</span>
                                </div>
                                {/* Gold */}
                                <div className="flex flex-col items-center gap-2">
                                    <Gem className="w-8 h-8 text-[#D4AF37]" strokeWidth={1} />
                                    <span className="text-sm font-medium text-black">Oro</span>
                                    <span className="text-[10px] text-black/40">de S/600</span>
                                </div>
                            </div>

                            {/* Rows */}
                            <div className="border-t border-black/10">
                                {benefits.map((b, i) => (
                                    <div
                                        key={i}
                                        className="grid grid-cols-[1fr_auto_auto_auto] md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-4 items-center py-4 border-b border-black/5 text-center"
                                    >
                                        <span className="text-left text-sm text-black/80 font-light">
                                            {b.label}
                                        </span>
                                        {(["bronze", "silver", "gold"] as const).map((tier) => (
                                            <span key={tier} className="flex justify-center">
                                                {typeof b[tier] === "boolean" ? (
                                                    b[tier] ? (
                                                        <Check className="w-4 h-4 text-black/60" />
                                                    ) : (
                                                        <span className="text-black/20">—</span>
                                                    )
                                                ) : (
                                                    <span className="text-xs text-black/60 font-light">
                                                        {b[tier]}
                                                    </span>
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 3 — CÓMO FUNCIONA
                ═══════════════════════════════════════════ */}
                <section className="bg-[#F5F0EB] py-24 lg:py-32">
                    <div className="container mx-auto px-4 max-w-5xl">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            variants={stagger}
                        >
                            <motion.h2
                                variants={fadeUp}
                                className="text-3xl md:text-4xl lg:text-5xl font-serif font-light text-black mb-20 tracking-tight text-center"
                            >
                                Cómo funciona
                            </motion.h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 text-center">
                                {[
                                    {
                                        num: "1",
                                        title: "REGISTRARSE",
                                        desc: "Hazte socia del Club Nezus y disfruta inmediatamente de las ventajas exclusivas. Dinos cuándo es tu cumpleaños y recibe una sorpresa ese día tan especial.",
                                    },
                                    {
                                        num: "2",
                                        title: "COMPRAR",
                                        desc: "Inicia sesión en nuestra área de socias o habla con nosotros por WhatsApp cuando compres. Las compras que hagas en 12 meses te ayudarán a subir de nivel.",
                                    },
                                    {
                                        num: "3",
                                        title: "DISFRUTA",
                                        desc: "Cada nivel de suscripción ofrece otras ventajas y premios. Canjea tus premios con cada compra. Comparte tu alegría e invita a una amiga a nuestros eventos exclusivos.",
                                    },
                                ].map((step) => (
                                    <motion.div key={step.num} variants={fadeUp} className="flex flex-col items-center">
                                        <div className="w-16 h-16 rounded-full border-2 border-black/20 flex items-center justify-center mb-8">
                                            <span className="font-serif text-2xl text-black">{step.num}</span>
                                        </div>
                                        <h3 className="text-sm font-medium tracking-[0.2em] uppercase text-black mb-4">
                                            {step.title}
                                        </h3>
                                        <p className="text-sm text-black/60 font-light leading-relaxed max-w-xs">
                                            {step.desc}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 4 — BANNER CTA CON LOGO
                ═══════════════════════════════════════════ */}
                <section className="bg-[#FAF8F5] py-20 lg:py-28">
                    <div className="container mx-auto px-4 max-w-6xl">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            variants={stagger}
                            className="bg-white border border-black/5 p-10 md:p-16 lg:p-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                        >
                            {/* Left — Decorative text */}
                            <motion.div variants={fadeUp} className="flex flex-col items-center lg:items-start">
                                <span className="font-serif text-6xl md:text-7xl lg:text-8xl font-light text-black/10 leading-none tracking-tight select-none">
                                    NEZUS
                                </span>
                                <span className="font-serif text-5xl md:text-6xl lg:text-7xl font-light text-black/10 leading-none tracking-tight select-none -mt-2">
                                    CLUB
                                </span>
                            </motion.div>

                            {/* Right — CTA */}
                            <motion.div variants={fadeUp} className="text-center lg:text-left">
                                <h3 className="text-2xl md:text-3xl font-serif font-light text-black mb-4">
                                    ¿Lista para unirte?
                                </h3>
                                <p className="text-sm text-black/60 font-light leading-relaxed mb-8 max-w-md">
                                    Regístrate hoy en el Club Nezus y brilla con luz propia, y recibirás
                                    un 10% de descuento en tu primera compra en línea.
                                </p>
                                <Link
                                    href="/registro"
                                    className="inline-block bg-black text-white text-xs uppercase tracking-[0.15em] font-medium px-10 py-4 hover:bg-black/85 transition-colors"
                                >
                                    Únete ya
                                </Link>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 5 — PRODUCTOS RECOMENDADOS
                ═══════════════════════════════════════════ */}
                {products.length > 0 && (
                    <section className="bg-white py-24 lg:py-32">
                        <div className="container mx-auto px-4 max-w-7xl">
                            <motion.div
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-80px" }}
                                variants={stagger}
                            >
                                <motion.h2
                                    variants={fadeUp}
                                    className="text-3xl md:text-4xl font-serif font-light text-black mb-16 tracking-tight text-center"
                                >
                                    También podría gustarte
                                </motion.h2>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                                    {products.map((p) => (
                                        <motion.div key={p.id} variants={fadeUp}>
                                            <Link href={`/producto/${p.slug}`} className="group block">
                                                <div className="relative aspect-square bg-[#F5F5F5] overflow-hidden mb-4">
                                                    {p.images?.[0] && (
                                                        <Image
                                                            src={p.images[0]}
                                                            alt={p.name}
                                                            fill
                                                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                                                            sizes="(max-width: 768px) 50vw, 25vw"
                                                        />
                                                    )}
                                                    <span className="absolute top-3 left-3 text-[9px] uppercase tracking-[0.15em] font-medium text-black/50">
                                                        Nuevo
                                                    </span>
                                                </div>
                                                <h4 className="text-xs md:text-sm font-medium text-black mb-1 line-clamp-2">
                                                    {p.name}
                                                </h4>
                                                <span className="text-sm text-black/70">
                                                    S/{p.price?.toFixed(2)}
                                                </span>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    </section>
                )}

                {/* ═══════════════════════════════════════════
                    SECCIÓN 6 — FAQ
                ═══════════════════════════════════════════ */}
                <section className="bg-[#FAF8F5] py-24 lg:py-32">
                    <div className="container mx-auto px-4 max-w-3xl">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            variants={stagger}
                        >
                            <motion.h2
                                variants={fadeUp}
                                className="text-3xl md:text-4xl font-serif font-light text-black mb-16 tracking-tight text-center"
                            >
                                Preguntas frecuentes
                            </motion.h2>

                            <motion.div variants={fadeUp}>
                                {faqs.map((f, i) => (
                                    <FaqItem key={i} q={f.q} a={f.a} />
                                ))}
                            </motion.div>

                            <motion.div variants={fadeUp} className="flex flex-col items-center mt-12 gap-6">
                                <Link
                                    href="/nosotros"
                                    className="inline-block bg-black text-white text-xs uppercase tracking-[0.15em] font-medium px-10 py-4 hover:bg-black/85 transition-colors"
                                >
                                    Más información
                                </Link>
                                <div className="flex flex-col items-center gap-1 text-[11px] text-black/40">
                                    <Link href="/terminos" className="underline underline-offset-4 hover:text-black/60 transition-colors">
                                        Términos y condiciones del Club Nezus
                                    </Link>
                                    <Link href="/politica-privacidad" className="underline underline-offset-4 hover:text-black/60 transition-colors">
                                        Política de privacidad del Club Nezus
                                    </Link>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 7 — ¿YA ERES SOCIA?
                ═══════════════════════════════════════════ */}
                <section className="relative h-100 md:h-125 overflow-hidden">
                    <Image
                        src="/images/club-nezus-banner.png"
                        alt="Club Nezus"
                        fill
                        className="object-cover"
                        sizes="100vw"
                    />
                    <div className="absolute inset-0 bg-black/30" />
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4"
                    >
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light text-white mb-4 tracking-tight">
                            ¿Ya eres socia?
                        </h2>
                        <p className="text-white/80 text-sm md:text-base font-light mb-8 max-w-md">
                            Actualiza tu nivel y consigue muchas más ventajas.
                        </p>
                        <Link
                            href="/perfil"
                            className="inline-block bg-black text-white text-xs uppercase tracking-[0.15em] font-medium px-10 py-4 hover:bg-black/85 transition-colors"
                        >
                            Más información
                        </Link>
                    </motion.div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 8 — SERVICIOS DE NEZUS
                ═══════════════════════════════════════════ */}
                <section className="bg-white py-24 lg:py-32">
                    <div className="container mx-auto px-4 max-w-6xl">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            variants={stagger}
                        >
                            <motion.h2
                                variants={fadeUp}
                                className="text-3xl md:text-4xl font-serif font-light text-black mb-20 tracking-tight text-center"
                            >
                                Servicios de Nezus
                            </motion.h2>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16 text-center">
                                {[
                                    {
                                        icon: MessageCircle,
                                        title: "CHAT POR WHATSAPP",
                                        desc: "¿Necesitas ayuda? Ponte en contacto con nuestro equipo.",
                                        link: "#",
                                        linkText: "¿Necesitas ayuda?",
                                    },
                                    {
                                        icon: CalendarCheck,
                                        title: "PEDIR CITA EN EL SHOWROOM",
                                        desc: "Pide cita con nuestras asesoras en nuestro showroom más cercano.",
                                        link: "#",
                                        linkText: "Reserva tu cita",
                                    },
                                    {
                                        icon: HelpCircle,
                                        title: "ATENCIÓN AL CLIENTE",
                                        desc: "Descubre las respuestas a nuestras preguntas frecuentes.",
                                        link: "#",
                                        linkText: "Preguntas frecuentes",
                                    },
                                    {
                                        icon: Gift,
                                        title: "SERVICIOS DE REGALO",
                                        desc: "Añade un toque personalizado a tus obsequios.",
                                        link: "#",
                                        linkText: "Añade un toque personalizado",
                                    },
                                ].map((s) => (
                                    <motion.div key={s.title} variants={fadeUp} className="flex flex-col items-center">
                                        <s.icon className="w-10 h-10 text-black/40 mb-6" strokeWidth={1} />
                                        <h4 className="text-[10px] md:text-xs font-medium tracking-[0.15em] uppercase text-black mb-3">
                                            {s.title}
                                        </h4>
                                        <p className="text-xs text-black/50 font-light leading-relaxed mb-3 max-w-50">
                                            {s.desc}
                                        </p>
                                        <span className="text-[11px] text-black/60 underline underline-offset-4 cursor-pointer hover:text-black transition-colors">
                                            {s.linkText}
                                        </span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    SECCIÓN 9 — NEWSLETTER / REGISTRO CTA
                ═══════════════════════════════════════════ */}
                <section className="bg-linear-to-r from-[#F8E8E0] to-[#F2D1CB] relative overflow-hidden">
                    <div className="container mx-auto px-4 max-w-6xl py-20 lg:py-28">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={stagger}
                            className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 items-center"
                        >
                            {/* Left — Text */}
                            <div className="flex flex-col items-center lg:items-start text-center lg:text-left relative z-10">
                                <motion.h2
                                    variants={fadeUp}
                                    className="text-2xl md:text-3xl lg:text-4xl font-serif font-light text-black mb-6 tracking-tight"
                                >
                                    Regístrate y consigue un 10% de descuento
                                </motion.h2>
                                <motion.p
                                    variants={fadeUp}
                                    className="text-sm text-black/60 font-light leading-relaxed mb-10 max-w-xl"
                                >
                                    Entérate antes que nadie de todas las actualizaciones sobre nuevas
                                    colecciones, ideas de estilo y de regalo y acceso exclusivo. Regístrate
                                    hoy en el Club Nezus y recibe un 10% de descuento* en tu próxima compra
                                    online (solo en artículos sin descuento).{" "}
                                    <Link href="/terminos" className="underline underline-offset-4 text-black/60 hover:text-black transition-colors">
                                        * Se aplican términos y condiciones
                                    </Link>
                                </motion.p>
                                <motion.div variants={fadeUp}>
                                    <Link
                                        href="/registro"
                                        className="inline-block bg-black text-white text-xs uppercase tracking-[0.15em] font-medium px-10 py-4 hover:bg-black/85 transition-colors border border-black"
                                    >
                                        Únete al club
                                    </Link>
                                </motion.div>
                            </div>

                            {/* Right — Emblem (large, floating) */}
                            <motion.div
                                variants={fadeUp}
                                className="hidden lg:flex items-center justify-center"
                            >
                                <div className="w-50 h-50 relative">
                                    <Image
                                        src="/club-emblem.png"
                                        alt=""
                                        fill
                                        className="object-contain drop-shadow-2xl"
                                        aria-hidden="true"
                                    />
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>
            </div>
        </main>
    )
}
