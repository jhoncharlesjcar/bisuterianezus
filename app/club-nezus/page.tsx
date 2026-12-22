"use client"

import { Header } from "@/components/layout/header"
import Image from "next/image"
import Link from "next/link"
import { useState, useEffect } from "react"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { useInitialAnchor } from "@/hooks/use-initial-anchor"
import { createClient } from "@/lib/supabase/client"
import { useBusinessWhatsApp } from "@/hooks/use-site-config"
import { formatPrice } from "@/lib/utils"
import { CalendarCheck, Gift, HelpCircle, MessageCircle, Minus, Plus } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { ClubBenefits } from "./club-benefits"

const action = "inline-flex w-[230px] max-w-full min-h-11 items-center justify-center border border-black bg-black px-4 py-2 text-center font-sans text-base font-medium leading-[1.4] text-white transition-colors duration-300 hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 active:bg-neutral-200 active:text-black"
const display = "hero-title text-[36px] lg:text-[47px]"
const subtitle = "text-[21px] leading-[1.4] text-pretty"
const sectionTitle = "campaign-title text-center"
const arrow = "size-11 rounded-none border-none bg-black text-white shadow-none hover:bg-neutral-800 hover:text-white disabled:hidden lg:hidden"

const steps = [
  { title: "REGISTRARSE", desc: "Hazte socia del Club Nezus y disfruta inmediatamente de las ventajas exclusivas. Dinos cuándo es tu cumpleaños y recibe una sorpresa ese día tan especial." },
  { title: "COMPRAR", desc: "Inicia sesión en nuestra área de socias o habla con nosotros por WhatsApp cuando compres. Las compras que hagas en 12 meses te ayudarán a subir de nivel." },
  { title: "DISFRUTA", desc: "Cada nivel de suscripción ofrece otras ventajas y premios. Canjea tus premios con cada compra. Comparte tu alegría e invita a una amiga a nuestros eventos exclusivos." },
]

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

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border-b border-black/20">
      <summary className="flex min-h-[69px] cursor-pointer list-none items-center justify-between gap-[29px] px-[13px] py-[23px] text-left text-base leading-[1.4] group-open:font-semibold hover:bg-black/[0.025] focus-visible:outline-2 focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
        {q}
        <Plus className="size-4 shrink-0 group-open:hidden" strokeWidth={1.4} aria-hidden />
        <Minus className="hidden size-4 shrink-0 group-open:block" strokeWidth={1.4} aria-hidden />
      </summary>
      <p className="campaign-copy px-[13px] pb-[34px]">{a}</p>
    </details>
  )
}

function ClubSteps() {
  const reveal = useScrollReveal()
  return (
    <section ref={reveal} className="mx-auto max-w-[1600px] px-5 pt-[34px] pb-10 text-center lg:px-9 lg:pb-[68px]">
      <h2 className={display}>Cómo funciona</h2>
      <ol className="mt-9 grid gap-9 md:grid-cols-3 lg:mt-12 lg:gap-12">
        {steps.map(({ title, desc }, index) => (
          <li key={title} className="mx-auto max-w-[410px]">
            <div className="relative mx-auto mb-5 grid h-[60px] w-12 place-items-center font-serif text-[34px] lg:mb-7" aria-hidden>
              <svg viewBox="0 0 48 60" className="absolute inset-0" fill="none">
                <path d="M14 1h20q2 0 4 2l7 9q2 2 2 5v26q0 3-2 5l-7 9q-2 2-4 2H14q-2 0-4-2l-7-9q-2-2-2-5V17q0-3 2-5l7-9q2-2 4-2Z" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              {index + 1}
            </div>
            <h3 className="collection-caption font-normal">{title}</h3>
            <p className="campaign-copy mt-2">{desc}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function ClubServices() {
  const reveal = useScrollReveal()
  const phone = useBusinessWhatsApp()
  const contact = `https://wa.me/${phone}`
  const services = [
    {
      icon: MessageCircle, title: "Chat por WhatsApp", desc: "Contacta con nuestro equipo para resolver tus dudas.",
      href: contact, linkText: "¿Necesitas ayuda?",
    },
    {
      icon: CalendarCheck, title: "Cita en el showroom", desc: "Coordina tu visita con una asesora de Nezus.",
      href: `${contact}?text=${encodeURIComponent("Hola, quisiera reservar una cita en el showroom de Nezus.")}`, linkText: "Reserva tu cita",
    },
    {
      icon: HelpCircle, title: "Atención al cliente", desc: "Consulta cómo funcionan los niveles y beneficios del club.",
      href: "#preguntas", linkText: "Preguntas frecuentes",
    },
    {
      icon: Gift, title: "Servicios de regalo", desc: "Añade un toque personalizado a tus obsequios.",
      href: `${contact}?text=${encodeURIComponent("Hola, quisiera consultar las opciones de regalo de Nezus.")}`, linkText: "Consulta las opciones",
    },
  ]
  return (
    <section ref={reveal} className="bg-white px-5 py-[34px] text-center lg:py-[55px]">
      <h2 className={sectionTitle}>Servicios de Nezus</h2>
      <ul className="mx-auto mt-[34px] grid max-w-[1440px] gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {services.map(({ title, icon: Icon, desc, href, linkText }) => (
          <li key={title} className="flex flex-col items-center">
            <Icon className="mb-5 size-10" strokeWidth={1.1} aria-hidden />
            <h3 className="collection-caption text-sm font-normal">{title}</h3>
            <p className="my-2 max-w-64 text-pretty text-sm leading-[1.5]">{desc}</p>
            <a href={href} className="campaign-link mt-auto text-sm hover:opacity-65 focus-visible:outline-2">{linkText}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface Product {
  id: string
  name: string
  price: number
  image_url: string | null
  slug: string
}

function ClubRecommendations() {
  const reveal = useScrollReveal()
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    let current = true
    createClient()
      .from("products")
      .select("id, name, price, slug, image_url")
      .order("created_at", { ascending: false })
      .limit(4)
      .then(({ data }) => {
        if (current && data) setProducts(data)
      })
    return () => { current = false }
  }, [])

  if (!products.length) return null
  return (
    <section ref={reveal} className="mx-auto max-w-[1920px] px-[18px] pt-8 pb-10 lg:pt-[34px] lg:pb-[72px]">
      <h2 className={sectionTitle} id="recomendados">También podría gustarte</h2>
      <Carousel aria-labelledby="recomendados" opts={{ align: "start", slidesToScroll: "auto" }} className="mt-5 lg:mt-8">
        <CarouselContent>
          {products.map(product => (
            <CarouselItem key={product.id} className="basis-1/2 md:basis-1/3 lg:basis-1/4">
              <Link href={`/producto/${product.slug}`} className="group flex h-full flex-col bg-white pb-5 text-center text-xs leading-[1.4] focus-visible:outline-2 focus-visible:-outline-offset-2">
                <div className="relative mb-3 aspect-square overflow-hidden">
                  <Image src={product.image_url || "/placeholder.svg"} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                    className="object-cover store-product-image" />
                </div>
                <span className="mb-1 self-center rounded-full bg-[#f2efe9] px-2 py-0.5 text-[11px]">Nuevo</span>
                <h3 className="mb-1 px-2 font-sans font-semibold tracking-[0.025rem] text-balance wrap-anywhere">{product.name}</h3>
                <span className="mt-auto tabular-nums">{formatPrice(product.price)}</span>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className={`${arrow} -left-[18px]`} aria-label="Productos anteriores" />
        <CarouselNext className={`${arrow} -right-[18px]`} aria-label="Productos siguientes" />
      </Carousel>
    </section>
  )
}

export default function ClubNezus() {
  const reveal = useScrollReveal()
  useInitialAnchor("preguntas")

  return (
    <div className="bg-[#f2efe9] font-sans text-black tracking-[0.025rem] selection:bg-[#b59d7c]/30">
      <Header variant="solid" />
      <main className="pt-[var(--store-header,56px)] lg:pt-[var(--store-header,100px)]">
        <section className="overflow-hidden bg-[#f8e8e0]">
          <div className="mx-auto grid min-h-[600px] max-w-[1920px] content-center items-center gap-1 px-[15px] pt-5 pb-12 text-center md:grid-cols-2 md:gap-6 md:px-[5.3%] md:py-10 md:text-left lg:px-[68px]">
            <div className="relative mx-auto h-[265px] w-full max-w-[580px] md:order-last md:h-[470px] lg:h-[520px]">
              <Image src="/club-emblem.png" alt="" fill preload sizes="(min-width: 1024px) 740px, (min-width: 768px) 55vw, 360px"
                className="scale-[1.24] object-contain md:scale-[1.4]" />
            </div>
            <div className="relative mx-auto max-w-[500px] md:mx-0 md:max-w-[min(40vw,576px)]">
              <h1 className={display}>Club Nezus</h1>
              <p className={subtitle}>Únete hoy mismo al Club Nezus y benefíciate de nuestros premios, regalos y experiencias exclusivas.</p>
              <Link className={`${action} mt-10`} href="/registro">Únete ahora</Link>
            </div>
          </div>
        </section>

        <ClubBenefits />
        <ClubSteps />

        <section className="mx-auto max-w-[1600px] px-[15px] pb-[34px] text-center">
          <div className="mx-auto grid max-w-2xl items-center bg-white lg:max-w-none lg:grid-cols-[65fr_35fr]">
            <div aria-hidden className="grid aspect-[1.74] w-full place-items-center bg-[#fdfbf9]">
              <div className="bg-[linear-gradient(118deg,#6a313a_4%,#c68376_20%,#87413e_31%,#e3b1a2_40%,#813d41_49%,#582a31_60%,#cd9282_74%,#7c373e_91%)] bg-clip-text font-serif text-[min(17vw,110px)] font-medium leading-[1.07] tracking-[0.075em] text-transparent lg:text-[min(10vw,150px)]">
                NEZUS<br />CLUB
              </div>
            </div>
            <div className="mx-auto max-w-[470px] px-[25px] pt-6 pb-[34px] lg:px-10 lg:py-12">
              <h2 className="font-medium text-[21px] leading-[1.2] lg:text-[27px]">¿Lista para unirte?</h2>
              <p className="campaign-copy mt-7 lg:mt-9">Regístrate hoy en el Club Nezus y recibe un 10 % de descuento en tu primera compra en línea.</p>
              <Link className={`${action} mt-10`} href="/registro">Únete ya</Link>
            </div>
          </div>
        </section>

        <ClubRecommendations />

        <section id="preguntas" aria-labelledby="titulo-preguntas" className="scroll-mt-[57px] bg-white px-[13px] py-[34px] text-center md:px-[34px] lg:scroll-mt-[65px] lg:pb-[68px]">
          <h2 id="titulo-preguntas" className="campaign-title text-[21px] lg:text-[30px]">Preguntas frecuentes</h2>
          <div className="mx-auto mt-[34px] max-w-5xl border-t border-black/20 text-left">
            {faqs.map(faq => <FaqItem key={faq.q} {...faq} />)}
          </div>
          <div className="mt-12 flex flex-col items-center lg:mt-20">
            <Link className={action} href="/nosotros">Más información</Link>
            <div className="mt-8 flex flex-col text-sm underline-offset-4 sm:flex-row sm:gap-8">
              <Link href="/terminos" className="py-3 underline hover:opacity-70">Términos y condiciones del Club Nezus</Link>
              <Link href="/politica-privacidad" className="py-3 underline hover:opacity-70">Política de privacidad del Club Nezus</Link>
            </div>
          </div>
        </section>

        <section ref={reveal} data-reveal="campaign" className="relative flex min-h-[600px] items-end justify-center bg-[#34382a] px-[15px] py-16 text-center text-white md:items-center">
          <Image src="/images/club-nezus-banner.png" alt="" fill className="object-cover object-[35%_center] md:object-[50%_54%]" sizes="100vw" />
          <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/45 to-transparent md:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,.65),rgba(0,0,0,.1)_80%)]" />
          <div className="relative max-w-[640px]">
            <h2 className={display}>¿Ya eres socia?</h2>
            <p className={subtitle}>Actualiza tu nivel y consigue muchas más ventajas.</p>
            <Link href="/perfil" className={`${action} mt-10 focus-visible:outline-white`}>Ir a mi cuenta</Link>
          </div>
        </section>

        <ClubServices />

        <section ref={reveal} className="bg-[#f8e8e0]">
          <div className="mx-auto grid max-w-[1536px] items-center gap-8 overflow-hidden px-[22px] pt-6 pb-8 text-center lg:grid-cols-[3fr_2fr] lg:px-[68px] lg:py-11">
            <div className="mx-auto max-w-[620px]">
              <h2 className="text-[21px] font-medium leading-[1.2] text-balance lg:text-2xl">Regístrate y consigue un 10 % de descuento</h2>
              <p className="campaign-copy mt-5 lg:mt-6">
                Descubre antes que nadie las nuevas colecciones, ideas de estilo y propuestas de regalo.
                Únete al Club Nezus para recibir un 10 % de descuento en tu primera compra online de artículos sin rebaja.{" "}
                <Link href="/terminos" className="underline underline-offset-4 hover:opacity-70">Se aplican términos y condiciones</Link>
              </p>
              <Link className={`${action} mt-8 lg:mt-10`} href="/registro">Únete al club</Link>
            </div>
            <div className="relative hidden h-[244px] lg:block">
              <Image src="/club-emblem.png" alt="" fill sizes="360px" className="scale-[1.3] object-contain" />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
