import type { Metadata } from "next"
import Image from "next/image"
import { Star } from "lucide-react"
import { Header } from "@/components/layout/header"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { RevealItem } from "@/components/ui/reveal-item"
import { StoreMap } from "@/components/brand/store-map"
import styles from "./nosotros.module.css"

export const metadata: Metadata = {
  title: "Nuestra historia",
  description: "Conoce la bisutería artesanal de Nezus, los detalles que hacen única cada pieza y nuestro showroom en Magdalena del Mar, Lima.",
  alternates: { canonical: "/nosotros" },
}

const values = [
  {
    title: "Tiempo y dedicación",
    image: "/images/banners/aretes-banner-premium.png",
    alt: "Aretes dorados de cadena fina sobre un pedestal de piedra",
    description: "Elaboramos cada diseño con paciencia y precisión. El cuidado de cada detalle le da su valor.",
  },
  {
    title: "Identidad propia",
    image: "/images/lifestyle/lifestyle-aretes-filigrana-perlas-caja.png",
    alt: "Aretes de filigrana dorada con perlas enmarcando el rostro",
    description: "Las manos de quien crea cada pieza dejan su huella en la forma, la combinación de colores y el acabado.",
  },
  {
    title: "Artesanía fina",
    image: "/images/banners/pulseras-banner-premium.png",
    alt: "Detalle de tres pulseras doradas con piedras de distintos tamaños",
    description: "Creamos piezas 100 % a mano con metales y cristales seleccionados para perdurar y celebrar tu autenticidad.",
  },
  {
    title: "Exclusividad accesible",
    image: "/images/lifestyle-pulsera-cristales-rosa-dorado.png",
    alt: "Pulsera de cristales rosados y detalles dorados en la muñeca",
    description: "Creemos que la exclusividad no debe depender del precio. Acercamos el diseño de autor sin comprometer la calidad.",
  },
]

export default function Nosotros() {
  return (
    <div className="bg-white font-sans text-black tracking-[0.025rem] selection:bg-[#b59d7c]/25">
      <Header variant="solid" />
      <main className="mx-auto max-w-[1920px] pt-[var(--store-header,56px)] lg:pt-[var(--store-header,100px)]">
        <header className={`${styles.cover} relative flex min-h-[600px] items-end justify-center bg-[#614435] px-[15px] text-center md:items-center md:pb-[30px]`}>
          <Image
            src="/images/nosotros-showroom.png"
            alt="Vitrina del showroom de Nezus con aretes, pulseras y collares artesanales"
            fill
            preload
            sizes="(min-width: 1920px) 1920px, 100vw"
            className="object-cover object-[54%_center] md:object-[center_54%]"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/25 to-transparent md:bg-[linear-gradient(0deg,#1e0f0a33,#1e0f0a8c_52%,#1e0f0a26)]" />
          <AnimatedTitle
            as="h1"
            text="Acerca de Nezus"
            theme="dark"
            className="hero-title relative text-[36px] lg:text-[47px]"
          />
        </header>

        <div className="mx-auto max-w-[1054px] px-[15px] pt-[34px] text-center">
          <h2 className="campaign-title">Artesanía con alma, diseño con intención</h2>
          <p className="campaign-copy mt-[34px]">
            En Nezus creemos que cada pieza comienza mucho antes de tomar forma. Comienza con una idea,
            una emoción y el deseo de crear algo que la producción en serie no pueda reemplazar.
            El tiempo que dedicamos a cada pieza es parte de su valor.
          </p>
        </div>

        <div className="px-[13px] pt-[88px] lg:px-[34px] lg:pt-[102px]">
          <h2 className="collection-title text-center">El encanto de lo auténtico</h2>
          <ul className="mt-[34px] grid gap-y-[55px] sm:grid-cols-2 sm:gap-x-[34px] lg:mt-12 xl:grid-cols-4 2xl:gap-x-[55px]">
            {values.map(({ title, image, alt, description }) => (
              <RevealItem key={title}>
                <div className="relative aspect-video overflow-hidden bg-[#f2efe9]">
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    sizes="(min-width: 1920px) 425px, (min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-[34px] text-[21px] font-medium leading-[1.2] lg:text-[27px]">{title}</h3>
                <p className="campaign-copy mt-4">{description}</p>
              </RevealItem>
            ))}
          </ul>
        </div>

        <div className="mx-auto my-[68px] grid max-w-[1536px] items-center px-[15px] md:grid-cols-2 md:px-[34px] lg:my-[90px]">
          <div className="relative mx-auto aspect-square w-full max-w-[350px] md:max-w-[570px]">
            <Image src="/club-emblem.png" alt="" fill sizes="(min-width: 1200px) 570px, (min-width: 768px) 45vw, 350px" className="object-contain" />
          </div>
          <div className="mx-auto max-w-[480px] pt-6 md:px-5 md:pt-0">
            <h2 className="collection-caption">Nuestra filosofía</h2>
            <figure className="mt-3">
              <blockquote className="campaign-title">«Una creación hecha con intención, identidad y cuidado»</blockquote>
              <figcaption className="mt-4 flex gap-1 text-[#996e38]">
                <span className="sr-only">5 de 5 estrellas</span>
                {[1, 2, 3, 4, 5].map(star => <Star key={star} aria-hidden className="size-4 fill-current" strokeWidth={1} />)}
              </figcaption>
            </figure>
            <p className="campaign-copy mt-6">
              Nezus es un atelier digital donde la tecnología permanece en silencio para que la artesanía
              sea la protagonista. Diseñamos experiencias que acompañan historias, celebran la autenticidad
              y permanecen en la memoria.
            </p>
          </div>
        </div>

        <StoreMap />
      </main>
    </div>
  )
}
